/* Solo — Écoute du piano à deux mains : détection guidée par la partition.

   1. Découpage rapide : à chaque image (60 fois par seconde), les 8 192 derniers échantillons
      du micro passent dans une FFT (fenêtre de Hann) : le spectre de 0 à 4,5 kHz.
   2. Harmoniques : chaque note de piano est un gabarit (fondamentale + harmoniques, étirées
      comme sur un vrai piano, plus pauvres vers l'aigu). Le spectre est expliqué comme une somme
      de gabarits (factorisation non négative) : quand plusieurs notes sonnent, chacune reçoit
      sa part. Les gabarits apprennent le timbre et l'accord du piano de l'élève pendant qu'il joue.
   3. Contexte musical : on ne cherche que les notes attendues, en les mettant en concurrence
      avec leurs voisines (un demi-ton, une octave), les notes encore tenues et la suivante.
      Une note est validée si elle vient d'être frappée (sa part monte nettement), domine ses
      voisines, dépasse le bruit de la pièce et possède une énergie qui lui est propre.
   Basic Pitch (réseau de neurones de Spotify, voir mic.js) vient en renfort quand il est chargé.
   Réglages éprouvés sur des milliers d'étapes simulées (tmp/h/sim.js) : pianos à queue, droit
   et numérique, désaccordés, pièce réverbérante, télé allumée, mains décalées ou inégales. */

const HEAR = {
  N: 8192, // fenêtre longue : la hauteur des notes
  NS: 2048, // fenêtre courte : les attaques
  FMAX: 4500,
  H: 10, // harmoniques par gabarit
  P: {
    absr: 0.02, // part minimale parmi les notes entendues
    dom: 1.5, // domine ses voisines d'un demi-ton
    rise: 2, // montée nécessaire pour une nouvelle attaque
    rer: 1.15, // montée suffisante pour une note refrappée (son attaque propre a été entendue)
    jump: 0.4, // saut d'une harmonique dans la fenêtre courte : une attaque
    sup: 0.5, // part du gabarit vraiment présente
    sp: 0.3,
    jfr: 0.4, // part des harmoniques qui doivent sauter ensemble
    gap: 0.05, // délai minimal entre une validation et une nouvelle attaque de la même note
    snr: 4,
    own: 2,
    odd: 0.2,
    oct: 0.3,
    onk: 2.5,
    onf: 2,
    hold: 2,
    it: 12,
    learn: 0.12, // vitesse d'apprentissage du timbre
    cons: 1,
    cgap: 0.03,
    buddy: 1,
    pen: 0.3,
  },
  ready: false,
  tpl: new Map(), // gabarits calculés
  gain: new Map(), // gain appris de chaque harmonique, par note
  tune: 0, // accord du piano (cents), appris
  devs: [],
  meas: [],
  hist: new Map(),
  att: new Map(), // notes déjà validées : il faudra une nouvelle attaque
  non: new Map(), // début de la dernière attaque propre à chaque note (fenêtre courte)
  nonL: new Map(),
  px: [], // spectres courts des images précédentes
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
  HEAR.px = [];
  HEAR.noise = new Float64Array(HEAR.NB);
  HEAR.noiseS = new Float64Array(HEAR.kS1);
  HEAR.XS = new Float64Array(HEAR.kS1);
  HEAR.ncal = 0;
  HEAR.tpl.clear();
  HEAR.ready = false;
}
/* bruit de la pièce : moyenne des spectres pendant la seconde de silence du réglage */
function polyCal(x) {
  if (!HEAR.sr || x.length < HEAR.N) return;
  const S = magSpec(x, HEAR.N, HEAR.win, HEAR.NB, HEAR.S);
  for (let k = 0; k < HEAR.NB; k++) HEAR.noise[k] += S[k];
  const X = magSpec(x, HEAR.NS, HEAR.winS, HEAR.kS1, HEAR.X);
  for (let k = 0; k < HEAR.kS1; k++) HEAR.noiseS[k] += X[k];
  HEAR.ncal++;
}
function polyCalEnd() {
  const n = Math.max(1, HEAR.ncal);
  let s = 0;
  for (let k = 0; k < HEAR.NB; k++) s += HEAR.noise[k] = HEAR.noise[k] / n + 1e-9;
  for (let k = 0; k < HEAR.kS1; k++) HEAR.noiseS[k] = HEAR.noiseS[k] / n + 1e-7;
  HEAR.nz = HEAR.noise.map(v => v / s); // gabarit « bruit » normalisé
  HEAR.ready = HEAR.ncal > 0;
}

/* ---------- gabarits ---------- */
/* fréquence de l'harmonique h : les cordes du piano sont raides, les harmoniques montent un
   peu plus haut que les multiples exacts (beaucoup plus dans l'aigu) */
const inharm = m => 1e-4 * 10 ** (Math.max(0, m - 36) / 32);
const partial = (m, h, tune = HEAR.tune) =>
  440 * 2 ** ((m - 69 + tune / 100) / 12) * h * Math.sqrt(1 + inharm(m) * h * h);
/* amplitude de départ : le spectre s'appauvrit vers l'aigu ; le micro d'un téléphone
   coupe les graves */
function prior(m, h) {
  const f = partial(m, h);
  let a = h ** -Math.min(2.6, Math.max(0.8, 0.8 + (m - 45) * 0.05));
  if (f < 180) a *= (f / 180) ** 2;
  return a;
}
function gainsOf(m) {
  let g = HEAR.gain.get(m);
  if (!g) HEAR.gain.set(m, (g = new Float64Array(HEAR.H + 1).fill(1)));
  return g;
}
/* gabarit d'une note : pics gaussiens sur les harmoniques (largeur de la fenêtre de Hann) */
function tplOf(m) {
  let t = HEAR.tpl.get(m);
  if (t) return t;
  const NB = HEAR.NB,
    g = gainsOf(m),
    pk = [];
  t = new Float64Array(NB);
  for (let h = 1; h <= HEAR.H; h++) {
    const f = partial(m, h);
    if (f >= HEAR.FMAX) break;
    const amp = prior(m, h) * g[h],
      c = f / HEAR.bin,
      w = Math.max(0.9, (0.004 * f) / HEAR.bin),
      k0 = Math.max(0, Math.floor(c - 4 * w)),
      k1 = Math.min(NB - 1, Math.ceil(c + 4 * w));
    for (let k = k0; k <= k1; k++) t[k] += amp * Math.exp(-0.5 * ((k - c) / w) ** 2);
    pk.push({ h, k0, k1, c });
  }
  const s = t.reduce((a, b) => a + b, 0) || 1;
  for (let k = 0; k < NB; k++) t[k] /= s;
  t.pk = pk;
  HEAR.tpl.set(m, t);
  return t;
}

/* attaque propre à une note : la plupart de ses harmoniques sautent ensemble dans la fenêtre
   courte (43 ms), par rapport aux trois images précédentes */
function noteOnset(m, X) {
  const P = HEAR.P,
    bs = HEAR.sr / HEAR.NS,
    px = HEAR.px;
  if (px.length < 3) return false;
  let n = 0,
    up = 0,
    odd = false;
  for (let h = 1; h <= 8; h++) {
    const f = partial(m, h);
    if (f > 4000) break;
    if (f < 150) continue;
    const k = Math.round(f / bs);
    if (k < 1 || k + 1 >= HEAR.kS1) break;
    const mx = Y => Math.max(Y[k - 1], Y[k], Y[k + 1]);
    const cur = mx(X),
      before = Math.min(mx(px[0]), mx(px[1]), mx(px[2]));
    n++;
    if (cur - before > P.jump) {
      up++;
      if (h % 2) odd = true; // pas seulement les harmoniques paires : ce n'est pas l'octave du dessus
    }
    if (n >= 6) break;
  }
  return odd && up >= Math.max(1, Math.ceil(P.jfr * n));
}

/* ---------- une image d'analyse : appelée par la boucle du micro pendant le jeu ---------- */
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
    HEAR.newStep = true;
  }
  /* attaques : flux spectral sur une fenêtre courte */
  const X = magSpec(x, HEAR.NS, HEAR.winS, HEAR.kS1, HEAR.X);
  let f = 0;
  for (let k = HEAR.kS0; k < HEAR.kS1; k++) {
    HEAR.XS[k] = Math.log(X[k] + 2 * HEAR.noiseS[k]);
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
  for (let k = Math.max(0, idx - 3); k < idx; k++) steps[k].n.forEach(e => C.add(e.m));
  if (ACC.on) ACC.on.forEach(o => o.a < now + 0.05 && o.z > now - 0.3 && C.add(o.m)); // l'accompagnement joué par Solo
  const sure = new Set(C); // ce qui doit sonner : l'étape, les notes encore tenues, l'accompagnement
  exp.forEach(m => [-1, 1, -12, 12].forEach(d => C.add(m + d)));
  if (steps[idx + 1]) steps[idx + 1].n.forEach(e => C.add(e.m));
  // une attaque dure plusieurs images : on retient son début
  for (const m of C)
    if (noteOnset(m, HEAR.XS)) {
      if (!(now - (HEAR.nonL.get(m) ?? -9) < 0.06)) HEAR.non.set(m, now);
      HEAR.nonL.set(m, now);
    }
  HEAR.px.unshift(Float64Array.from(HEAR.XS));
  if (HEAR.px.length > 3) HEAR.px.pop();
  const L = [...C].filter(m => m >= 21 && m <= 108),
    K = L.length + 1,
    NB = HEAR.NB,
    S = magSpec(x, HEAR.N, HEAR.win, NB, HEAR.S),
    W = L.map(tplOf).concat([HEAR.nz]);

  /* factorisation : activations a ≥ 0 telles que S ≈ Σ a·gabarit (divergence de Kullback-Leibler).
     Contexte musical : une note qui n'est pas attendue (voisine, octave, étape suivante) paie une
     pénalité ; à ressemblance égale (une octave, par exemple), c'est la note attendue qui l'emporte */
  let tot0 = 0;
  for (let k = 0; k < NB; k++) tot0 += S[k];
  const a = new Float64Array(K);
  for (let j = 0; j < K; j++)
    a[j] = j < L.length && HEAR.a.has(L[j]) ? Math.max(HEAR.a.get(L[j]), tot0 / K / 50) : tot0 / K;
  const R = new Float64Array(NB),
    Q = new Float64Array(NB),
    pen = L.map(m => (sure.has(m) ? 1 : 1 + P.pen)).concat([1]);
  const model = () => {
    R.fill(1e-12);
    for (let j = 0; j < K; j++) {
      const w = W[j],
        aj = a[j];
      for (let k = 0; k < NB; k++) R[k] += aj * w[k];
    }
    for (let k = 0; k < NB; k++) Q[k] = (S[k] + 1e-9) / R[k];
  };
  for (let it = 0; it < P.it; it++) {
    model();
    for (let j = 0; j < K; j++) {
      const w = W[j];
      let num = 0;
      for (let k = 0; k < NB; k++) num += w[k] * Q[k];
      a[j] *= num / pen[j]; // les gabarits sont normalisés (somme 1)
    }
  }
  model();
  let tot = 0;
  for (let j = 0; j < K - 1; j++) tot += a[j]; // somme des notes (sans le bruit)
  const A = new Map(L.map((m, j) => [m, a[j]]));
  HEAR.a = A;
  for (const m of L) {
    let h = HEAR.hist.get(m);
    if (!h || now - h.t > 0.2) HEAR.hist.set(m, (h = { t: now, v: [] })); // trou : on oublie
    h.t = now;
    h.v.push(A.get(m));
    if (h.v.length > 40) h.v.shift();
  }
  /* nouvelle étape : ce qui a été frappé avec l'étape précédente lui appartient. Une note
     attendue frappée en même temps (l'élève a rejoué tout l'accord pour corriger une fausse
     note), ou qui n'est que l'harmonique (octave, douzième…) d'une note qu'on vient d'entendre,
     devra être frappée de nouveau */
  if (HEAR.newStep) {
    HEAR.newStep = false;
    if (P.cons)
      for (const m of exp) {
        const on = HEAR.non.get(m) ?? -9,
          withPrev = now - on < 0.3 && on < now - P.cgap,
          harm = [12, 19, 24, 28, 31, 36].some(d => {
            const s = HEAR.att.get(m - d);
            return s && now - s.t < 0.4;
          });
        if (withPrev || harm) HEAR.att.set(m, { t: now });
      }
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
    /* les harmoniques de la note sont-elles vraiment là ? (part du gabarit dont l'énergie,
       une fois retirées les autres notes, est bien présente) : une note fantôme, créée par
       une seule harmonique d'une autre note, n'a pas ses autres harmoniques */
    support = m => {
      const w = col(m),
        am = A.get(m);
      let yes = 0,
        all = 0;
      for (const p of w.pk) {
        let e = 0,
          x = 0,
          n = 0;
        for (let k = p.k0; k <= p.k1; k++) {
          e += resid(m, k);
          x += am * w[k];
          n += HEAR.noise[k];
        }
        if (x < n) continue; // harmonique noyée dans le bruit : ni pour ni contre
        all += x;
        if (e > P.sp * x) yes += x;
      }
      return yes / (all + 1e-12);
    },
    odd = m => {
      // partiels impairs contre pairs : ce qui distingue une note de son octave du haut
      let eo = 0,
        ee = 0;
      for (let h = 1; h <= 6; h++) {
        const k0 = Math.round(partial(m, h) / HEAR.bin);
        if (k0 + 3 >= NB) break;
        let v = 0;
        for (let k = k0 - 2; k <= k0 + 2; k++) v += resid(m, k);
        if (h % 2) eo += v;
        else ee += v;
      }
      return eo / (ee + 1e-12);
    };
  const fresh = HEAR.lastOn > HEAR.stepAt - 0.05 && now - HEAR.lastOn < 0.25,
    // ce qu'une voisine vient de gagner (une note voisine qui résonne encore ne gêne pas)
    fresh_ = m => {
      const s = HEAR.att.get(m);
      if (!A.has(m) || (s && s.acc && now - s.t < 1)) return 0; // une note juste qu'on vient de jouer
      const v = HEAR.hist.get(m).v;
      return Math.max(0, A.get(m) - Math.min(...v.slice(-24, -2), A.get(m)));
    };
  for (const m of exp) {
    const h = HEAR.hist.get(m).v,
      c = (h[h.length - 1] + (h[h.length - 2] ?? h[h.length - 1])) / 2,
      old = h.slice(-24, -2),
      base = old.length ? Math.min(...old) : 0,
      nb = Math.max(fresh_(m - 1), fresh_(m + 1)),
      s = HEAR.att.get(m),
      on = HEAR.non.get(m) ?? -9,
      // déjà validée (ou harmonique d'une note qu'on vient d'entendre) : il faut une nouvelle
      // attaque propre à cette note, et que sa part remonte
      attack = s
        ? on > s.t + P.gap && now - on < 0.3 && c > P.rer * Math.min(...h.slice(-12, -2), c)
        : c > P.rise * base || !old.length || fresh;
    let ok =
      attack &&
      c > P.absr * tot &&
      c > P.dom * nb &&
      snr(m) > P.snr &&
      own(m) > P.own &&
      (!P.sup || support(m) > P.sup);
    if (ok && Math.max(A.get(m + 12) || 0, A.get(m + 24) || 0) > P.oct * c) ok = odd(m) > P.odd;
    const n = ok ? (HEAR.cnt.get(m) || 0) + 1 : 0;
    HEAR.cnt.set(m, n);
    if (n >= P.hold) polyAccept(m, c);
  }
  /* octaves demandées ensemble : la note du haut se cache dans les harmoniques de celle du
     bas, un micro de téléphone ne peut pas les séparer ; on la valide avec sa note grave */
  const all = new Set(st.n.map(e => e.m));
  if (P.buddy)
    for (const m of exp)
      if (
        !got.has(m) &&
        ((all.has(m - 12) && got.has(m - 12)) || (all.has(m - 24) && got.has(m - 24)))
      )
        polyAccept(m, A.get(m) || 0);
  /* accord du piano : 0,12 s après chaque attaque, quand la fenêtre est pleine de la note */
  if (HEAR.tunedOn !== HEAR.lastOn && now - HEAR.lastOn > 0.12 && now - HEAR.lastOn < 0.3) {
    HEAR.tunedOn = HEAR.lastOn;
    st.n.forEach(e => tuneFrom(e.m, S));
  }
  polyLearn(L, A, W, Q, tot, now);
}
/* écart (en cents) entre le pic mesuré et la fondamentale (ou 2e harmonique) d'une note attendue,
   cherché à ±60 cents ; l'accord retenu est la médiane des 25 dernières mesures */
function tuneFrom(m, S) {
  const bin = HEAR.bin;
  for (let h = 1; h <= 2; h++) {
    const f = partial(m, h, 0);
    if (f < 150 || f > HEAR.FMAX - 100) continue;
    const lo = Math.floor((f * 2 ** -0.05) / bin),
      hi = Math.ceil((f * 2 ** 0.05) / bin);
    let kk = lo;
    for (let k = lo; k <= hi; k++) if (S[k] > S[kk]) kk = k;
    if (kk <= lo || kk >= hi || S[kk] < 6 * HEAR.noise[kk]) continue;
    const y0 = Math.log(S[kk - 1]),
      y1 = Math.log(S[kk]),
      y2 = Math.log(S[kk + 1]),
      dn = y0 - 2 * y1 + y2,
      cents = 1200 * Math.log2(((kk + (dn < 0 ? (0.5 * (y0 - y2)) / dn : 0)) * bin) / f);
    if (Math.abs(cents) > 55) continue;
    HEAR.devs.push(cents);
    if (HEAR.devs.length > 25) HEAR.devs.shift();
    if (HEAR.devs.length >= 4) {
      const d = [...HEAR.devs].sort((a, b) => a - b)[HEAR.devs.length >> 1];
      if (Math.abs(d - HEAR.tune) > 3) {
        HEAR.tune = d;
        HEAR.tpl.clear();
      }
    }
    return;
  }
}

/* ---------- apprentissage du piano de l'élève ---------- */
/* Pendant qu'une note validée sonne, chaque harmonique de son gabarit est rapprochée de ce
   qu'on entend vraiment (mise à jour multiplicative de la factorisation, bornée), et les
   notes voisines en profitent un peu. */
function polyLearn(L, A, W, Q, tot, now) {
  const P = HEAR.P,
    changed = new Set();
  for (const [m, s] of HEAR.att) {
    const j = L.indexOf(m);
    if (!s.acc || j < 0 || now - s.t > 0.6 || now - s.t < 0.08 || A.get(m) < 0.15 * tot) continue;
    const w = W[j];
    for (const p of w.pk) {
      let num = 0,
        den = 0;
      for (let k = p.k0; k <= p.k1; k++) {
        num += w[k] * Q[k];
        den += w[k];
      }
      if (den < 1e-4) continue; // harmonique trop faible dans le gabarit : rien à apprendre
      const r = Math.min(2, Math.max(0.5, num / den)) ** P.learn;
      [0, -1, 1, -2, 2].forEach((d, i) => {
        if (L.includes(m + d) && d && HEAR.att.has(m + d)) return; // la voisine apprend seule
        const gg = gainsOf(m + d),
          q = i ? (i < 3 ? 0.5 : 0.25) : 1;
        gg[p.h] = Math.min(5, Math.max(0.2, gg[p.h] * r ** q));
        changed.add(m + d);
      });
    }
  }
  changed.forEach(m => HEAR.tpl.delete(m));
}
function polyAccept(m, c) {
  if (got.has(m) || cur() !== steps[HEAR.idx]) return;
  // attaque « consommée » : une note répétée devra être refrappée
  HEAR.att.set(m, { t: AC.currentTime, acc: true });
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
  if (!h || !h.v.length) return false;
  let tot = 0;
  HEAR.a.forEach(v => (tot += v));
  return h.v[h.v.length - 1] > 0.01 * tot;
}
