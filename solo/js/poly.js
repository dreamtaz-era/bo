/* Solo — Écoute du piano à deux mains : détection guidée par la partition.

   1. Découpage rapide : à chaque image (60 fois par seconde), les 8 192 derniers échantillons
      du micro passent dans une FFT (fenêtre de Hann) : le spectre de 0 à 4,5 kHz.
   2. Harmoniques : chaque note de piano est un gabarit (fondamentale + harmoniques, légèrement
      étirées comme sur un vrai piano). Le spectre est expliqué comme une somme de gabarits
      (factorisation non négative) : quand plusieurs notes sonnent, chacune reçoit sa part.
   3. Contexte musical : on ne cherche que les notes attendues, en les mettant en concurrence
      avec leurs voisines (un demi-ton, une octave), les notes encore tenues et la suivante.
      Une note est validée si sa part monte nettement (nouvelle attaque), domine ses voisines,
      dépasse le bruit de la pièce et possède une énergie qui lui est propre.
   Basic Pitch (réseau de neurones de Spotify, voir mic.js) vient en renfort quand il est chargé.
   Réglages éprouvés sur des enregistrements simulés : piano Salamander, micro de téléphone
   (graves coupés), bruit de pièce, mains légèrement décalées. */

const HEAR = {
  N: 8192, // fenêtre longue : la hauteur des notes
  NS: 2048, // fenêtre courte : les attaques
  FMAX: 4500,
  P: {
    absr: 0.02,
    dom: 1.5,
    rise: 2,
    snr: 4,
    own: 2,
    odd: 0.2,
    oct: 0.3,
    onk: 2.5,
    onf: 2,
    hold: 2,
    it: 12,
  },
  ready: false,
  tpl: new Map(),
  hist: new Map(),
  cnt: new Map(),
  a: new Map(),
  fl: [],
  lastOn: -9,
  stepAt: 0,
  idx: -1,
  heard: [],
};

/* FFT complexe en place (radix 2), tables précalculées par taille */
const FFTT = {};
function fft(re, im) {
  const n = re.length;
  let T = FFTT[n];
  if (!T) {
    const rev = new Uint32Array(n),
      bits = Math.log2(n);
    for (let i = 0; i < n; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
      rev[i] = r;
    }
    const cs = new Float64Array(n / 2),
      sn = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      cs[i] = Math.cos((2 * Math.PI * i) / n);
      sn[i] = -Math.sin((2 * Math.PI * i) / n);
    }
    T = FFTT[n] = { rev, cs, sn };
  }
  const { rev, cs, sn } = T;
  for (let i = 0; i < n; i++) {
    const j = rev[i];
    if (j > i) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1,
      step = n / size;
    for (let i = 0; i < n; i += size)
      for (let j = 0, k = 0; j < half; j++, k += step) {
        const a = i + j,
          b = a + half,
          tr = re[b] * cs[k] - im[b] * sn[k],
          ti = re[b] * sn[k] + im[b] * cs[k];
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
  }
}
const hann = n =>
  Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
/* spectre d'amplitude des n derniers échantillons de x, jusqu'à kmax */
function magSpec(x, n, win, kmax, out) {
  const re = HEAR.re[n] || (HEAR.re[n] = new Float64Array(n)),
    im = HEAR.im[n] || (HEAR.im[n] = new Float64Array(n)),
    o = x.length - n;
  for (let i = 0; i < n; i++) {
    re[i] = x[o + i] * win[i];
    im[i] = 0;
  }
  fft(re, im);
  for (let k = 0; k < kmax; k++) out[k] = Math.hypot(re[k], im[k]) / n;
  return out;
}

/* prépare l'analyse pour la fréquence d'échantillonnage du micro */
function polyInit(sr) {
  HEAR.sr = sr;
  HEAR.bin = sr / HEAR.N;
  HEAR.NB = Math.floor(HEAR.FMAX / HEAR.bin);
  HEAR.win = hann(HEAR.N);
  HEAR.winS = hann(HEAR.NS);
  HEAR.kS0 = Math.floor(80 / (sr / HEAR.NS));
  HEAR.kS1 = Math.floor(4000 / (sr / HEAR.NS));
  HEAR.re = {};
  HEAR.im = {};
  HEAR.S = new Float64Array(HEAR.NB);
  HEAR.X = new Float64Array(HEAR.kS1);
  HEAR.prevX = null;
  HEAR.noise = new Float64Array(HEAR.NB);
  HEAR.ncal = 0;
  HEAR.tpl.clear();
  HEAR.ready = false;
}
/* bruit de la pièce : moyenne des spectres pendant la seconde de silence du réglage */
function polyCal(x) {
  if (!HEAR.sr || x.length < HEAR.N) return;
  const S = magSpec(x, HEAR.N, HEAR.win, HEAR.NB, HEAR.S);
  for (let k = 0; k < HEAR.NB; k++) HEAR.noise[k] += S[k];
  HEAR.ncal++;
}
function polyCalEnd() {
  const n = Math.max(1, HEAR.ncal);
  let s = 0;
  for (let k = 0; k < HEAR.NB; k++) s += HEAR.noise[k] = HEAR.noise[k] / n + 1e-9;
  HEAR.nz = HEAR.noise.map(v => v / s); // gabarit « bruit » normalisé
  HEAR.ready = HEAR.ncal > 0;
}

/* gabarit d'une note : pics gaussiens sur les harmoniques, plus faibles vers l'aigu,
   graves atténués comme par le micro d'un téléphone, léger étirement (inharmonicité) */
function tplOf(m) {
  let t = HEAR.tpl.get(m);
  if (t) return t;
  t = new Float64Array(HEAR.NB);
  const f0 = 440 * 2 ** ((m - 69) / 12);
  for (let h = 1; h <= 10; h++) {
    const f = f0 * h * Math.sqrt(1 + 0.0004 * h * h);
    if (f >= HEAR.FMAX) break;
    let amp = h ** -0.9;
    if (f < 180) amp *= (f / 180) ** 2;
    const c = f / HEAR.bin,
      w = Math.max(0.9, (0.004 * f) / HEAR.bin);
    for (
      let k = Math.max(0, Math.floor(c - 4 * w));
      k <= Math.min(HEAR.NB - 1, Math.ceil(c + 4 * w));
      k++
    )
      t[k] += amp * Math.exp(-0.5 * ((k - c) / w) ** 2);
  }
  const s = t.reduce((a, b) => a + b, 0) || 1;
  for (let k = 0; k < HEAR.NB; k++) t[k] /= s;
  HEAR.tpl.set(m, t);
  return t;
}

/* une image d'analyse : appelée par la boucle du micro pendant le jeu au piano */
function polyFrame(x) {
  if (!HEAR.ready || done || !steps[idx] || x.length < HEAR.N) return;
  const P = HEAR.P,
    now = AC.currentTime;
  if (HEAR.idx !== idx) {
    // nouvelle étape : on repart à zéro pour les compteurs, l'historique des notes est gardé
    HEAR.idx = idx;
    HEAR.stepAt = now + 0.06;
    HEAR.cnt.clear();
    HEAR.heard = [];
  }
  /* attaques : flux spectral sur une fenêtre courte */
  const X = magSpec(x, HEAR.NS, HEAR.winS, HEAR.kS1, HEAR.X);
  let f = 0;
  for (let k = HEAR.kS0; k < HEAR.kS1; k++) {
    const v = Math.log1p(5000 * X[k]);
    if (HEAR.prevX) f += Math.max(0, v - HEAR.prevX[k]);
    X[k] = v;
  }
  if (HEAR.prevX) {
    HEAR.fl.push(f);
    if (HEAR.fl.length > 30) HEAR.fl.shift();
    const srt = [...HEAR.fl].sort((a, b) => a - b),
      ref = HEAR.fl.length > 5 ? srt[srt.length >> 1] : f;
    if (f > P.onk * ref + P.onf && HEAR.fl.length > 2 && f >= HEAR.fl[HEAR.fl.length - 2])
      HEAR.lastOn = now;
  }
  HEAR.prevX = Float64Array.from(X);

  /* candidats : notes attendues, leurs voisines et octaves, notes encore tenues, la suivante */
  const st = steps[idx],
    exp = st.n.map(e => e.m).filter(m => !got.has(m));
  if (!exp.length) return;
  const C = new Set(st.n.map(e => e.m));
  exp.forEach(m => [-1, 1, -12, 12].forEach(d => C.add(m + d)));
  for (let k = Math.max(0, idx - 3); k < idx; k++) steps[k].n.forEach(e => C.add(e.m));
  if (steps[idx + 1]) steps[idx + 1].n.forEach(e => C.add(e.m));
  if (ACC.on) ACC.on.forEach(o => o.a < now + 0.05 && o.z > now - 0.3 && C.add(o.m)); // l'accompagnement joué par Solo
  const L = [...C].filter(m => m >= 21 && m <= 108),
    K = L.length + 1,
    NB = HEAR.NB,
    S = magSpec(x, HEAR.N, HEAR.win, NB, HEAR.S),
    W = L.map(tplOf).concat([HEAR.nz]);

  /* factorisation : activations a ≥ 0 telles que S ≈ Σ a·gabarit (divergence de Kullback-Leibler) */
  let tot0 = 0;
  for (let k = 0; k < NB; k++) tot0 += S[k];
  const a = new Float64Array(K);
  for (let j = 0; j < K; j++)
    a[j] = j < L.length && HEAR.a.has(L[j]) ? Math.max(HEAR.a.get(L[j]), tot0 / K / 50) : tot0 / K;
  const R = new Float64Array(NB),
    Q = new Float64Array(NB);
  for (let it = 0; it < P.it; it++) {
    R.fill(1e-12);
    for (let j = 0; j < K; j++) {
      const w = W[j],
        aj = a[j];
      for (let k = 0; k < NB; k++) R[k] += aj * w[k];
    }
    for (let k = 0; k < NB; k++) Q[k] = (S[k] + 1e-9) / R[k];
    for (let j = 0; j < K; j++) {
      const w = W[j];
      let num = 0;
      for (let k = 0; k < NB; k++) num += w[k] * Q[k];
      a[j] *= num; // les gabarits sont normalisés (somme 1)
    }
  }
  R.fill(1e-12);
  for (let j = 0; j < K; j++) for (let k = 0; k < NB; k++) R[k] += a[j] * W[j][k];
  let tot = 0;
  for (let j = 0; j < K; j++) tot += a[j];
  const A = new Map(L.map((m, j) => [m, a[j]]));
  HEAR.a = A;
  for (const m of L) {
    const h = HEAR.hist.get(m) || [];
    h.push(A.get(m));
    if (h.length > 40) h.shift();
    HEAR.hist.set(m, h);
  }
  const col = m => W[L.indexOf(m)],
    resid = (m, k) => Math.max(0, S[k] - (R[k] - A.get(m) * col(m)[k])),
    own = m => {
      const w = col(m);
      let e = 0,
        n = 0;
      for (let k = 0; k < NB; k++) {
        if (w[k] < 1e-6) continue;
        e += w[k] * resid(m, k);
        n += w[k] * HEAR.noise[k];
      }
      return e / (n + 1e-12);
    },
    snr = m => {
      const w = col(m);
      let e = 0,
        n = 0;
      for (let k = 0; k < NB; k++) {
        e += w[k] * S[k];
        n += w[k] * HEAR.noise[k];
      }
      return e / (n + 1e-12);
    },
    odd = m => {
      // partiels impairs contre pairs : ce qui distingue une note de son octave du haut
      const f0 = 440 * 2 ** ((m - 69) / 12);
      let eo = 0,
        ee = 0;
      for (let h = 1; h <= 6; h++) {
        const k0 = Math.round((f0 * h * Math.sqrt(1 + 0.0004 * h * h)) / HEAR.bin);
        if (k0 + 3 >= NB) break;
        let v = 0;
        for (let k = k0 - 2; k <= k0 + 2; k++) v += resid(m, k);
        if (h % 2) eo += v;
        else ee += v;
      }
      return eo / (ee + 1e-12);
    };
  const fresh = HEAR.lastOn > HEAR.stepAt - 0.05 && now - HEAR.lastOn < 0.25;
  for (const m of exp) {
    const h = HEAR.hist.get(m),
      c = (h[h.length - 1] + (h[h.length - 2] ?? h[h.length - 1])) / 2,
      old = h.slice(-24, -2),
      base = old.length ? Math.min(...old) : 0,
      nb = Math.max(A.get(m - 1) || 0, A.get(m + 1) || 0);
    let ok =
      c > P.absr * tot &&
      c > P.dom * nb &&
      (c > P.rise * base || !old.length || fresh) &&
      snr(m) > P.snr &&
      own(m) > P.own;
    if (ok && (A.get(m + 12) || 0) > P.oct * c) ok = odd(m) > P.odd;
    const n = ok ? (HEAR.cnt.get(m) || 0) + 1 : 0;
    HEAR.cnt.set(m, n);
    if (n >= P.hold) polyAccept(m, c);
  }
  /* octaves demandées ensemble : la note du haut se cache dans les harmoniques de celle du
     bas, un micro de téléphone ne peut pas les séparer ; on la valide avec sa note grave */
  const all = new Set(st.n.map(e => e.m));
  for (const m of exp)
    if (
      !got.has(m) &&
      ((all.has(m - 12) && got.has(m - 12)) || (all.has(m - 24) && got.has(m - 24)))
    )
      polyAccept(m, A.get(m) || 0);
}
function polyAccept(m, c) {
  if (got.has(m) || cur() !== steps[HEAR.idx]) return;
  HEAR.hist.set(m, Array(24).fill(c)); // attaque « consommée » : une note répétée devra être refrappée
  HEAR.heard.push(m);
  MG.last = m; // la détection une note à la fois (YIN) ne doit pas reprendre cette note comme une erreur
  MG.cnt = 0;
  $('mnote').textContent = "J'entends : " + HEAR.heard.map(label).join(' + ');
  submit(m, false);
}
/* le renfort du réseau de neurones ne valide une note que si l'analyse des harmoniques la
   voit aussi, même faiblement */
function polySees(m) {
  const h = HEAR.hist.get(m);
  if (!h || !h.length) return false;
  let tot = 0;
  HEAR.a.forEach(v => (tot += v));
  return h[h.length - 1] > 0.01 * tot;
}
