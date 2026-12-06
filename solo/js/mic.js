/* Solo — Micro et clavier USB : détection de la note (YIN), des accords (Basic Pitch), MIDI */

/* ---------- micro : détection YIN, calibration au bruit ambiant, attaques ---------- */
const MIC = {
  on: false,
  mute: 0,
  noise: 0.006,
  cb: null,
  stream: null,
  an: null,
  buf: null,
  raf: 0,
  prev: 0,
};
function yin(b, sr) {
  let x = b,
    s = sr;
  if (sr > 30000) {
    const h = new Float32Array(b.length >> 1);
    for (let i = 0; i < h.length; i++) h[i] = (b[2 * i] + b[2 * i + 1]) * 0.5;
    x = h;
    s = sr / 2;
  }
  const W = x.length >> 1,
    tmin = Math.max(2, Math.floor(s / 1500)),
    tmax = Math.min(W - 1, Math.ceil(s / 55)),
    d = new Float32Array(tmax + 2);
  for (let t = 1; t <= tmax + 1 && t < W; t++) {
    let v = 0;
    for (let i = 0; i < W; i++) {
      const q = x[i] - x[i + t];
      v += q * q;
    }
    d[t] = v;
  }
  let run = 0;
  d[0] = 1;
  for (let t = 1; t <= tmax + 1; t++) {
    run += d[t];
    d[t] = run ? (d[t] * t) / run : 1;
  }
  let tau = -1;
  for (let t = tmin; t <= tmax; t++)
    if (d[t] < 0.15) {
      while (t < tmax && d[t + 1] < d[t]) t++;
      tau = t;
      break;
    }
  if (tau < 1) return null;
  const a = d[tau - 1],
    b2 = d[tau],
    c = d[tau + 1],
    den = a + c - 2 * b2,
    sh = den ? (a - c) / (2 * den) : 0;
  return { f: s / (tau + sh), p: 1 - b2 };
}
function micLoop() {
  if (!MIC.on) return;
  const an = MIC.an,
    b = MIC.buf;
  an.getFloatTimeDomainData(b);
  let r = 0;
  for (let i = 0; i < b.length; i++) r += b[i] * b[i];
  r = Math.sqrt(r / b.length);
  const thr = Math.max(0.003, MIC.noise * [3.5, 2.4, 1.6][set.sens - 1]),
    muted = AC.currentTime < MIC.mute;
  let res = null;
  if (!muted && r > thr) {
    const y = yin(b, AC.sampleRate);
    if (y && y.f > 50 && y.f < 1500) {
      const mf = 69 + 12 * Math.log2(y.f / 440),
        m = Math.round(mf);
      res = { f: y.f, m, c: Math.round((mf - m) * 100), p: y.p };
    }
  }
  const onset = r > MIC.prev * 1.7 && r > thr * 1.4;
  if (onset) MIC.lastOn = AC.currentTime;
  MIC.prev = r * 0.5 + MIC.prev * 0.5;
  if (MIC.cb) MIC.cb(res, r / thr, onset);
  // piano : l'analyse des harmoniques guidée par la partition (poly.js) écoute toutes les notes
  if (MIC.cb === gameMic && isPiano() && MIC.an2 && !muted) {
    MIC.an2.getFloatTimeDomainData(MIC.buf2);
    polyFrame(MIC.buf2);
  }
  MIC.raf = requestAnimationFrame(micLoop);
}
async function micStart(cb) {
  MIC.cb = cb;
  if (MIC.on) return true;
  try {
    audioMode(true);
    ac();
    MIC.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const src = AC.createMediaStreamSource(MIC.stream);
    MIC.an = AC.createAnalyser();
    MIC.an.fftSize = 2048;
    MIC.buf = new Float32Array(2048);
    src.connect(MIC.an);
    // deuxième écoute, plus longue (8 192 échantillons) : l'analyse des harmoniques à deux mains
    MIC.an2 = AC.createAnalyser();
    MIC.an2.fftSize = HEAR.N;
    MIC.buf2 = new Float32Array(HEAR.N);
    src.connect(MIC.an2);
    polyInit(AC.sampleRate);
    try {
      const sp = AC.createScriptProcessor(4096, 1, 1),
        z = AC.createGain();
      z.gain.value = 0;
      src.connect(sp);
      sp.connect(z);
      z.connect(AC.destination);
      MIC.sp = sp;
      MIC.ring = new Float32Array(Math.round(AC.sampleRate * 1.2));
      MIC.rp = 0;
      sp.onaudioprocess = e => {
        const d = e.inputBuffer.getChannelData(0),
          Rg = MIC.ring;
        for (let i = 0; i < d.length; i++) {
          Rg[MIC.rp] = d[i];
          MIC.rp = (MIC.rp + 1) % Rg.length;
        }
      };
    } catch (e) {}
    const t0 = performance.now(),
      vals = [];
    await new Promise(ok => {
      const st = () => {
        MIC.an.getFloatTimeDomainData(MIC.buf);
        let r = 0;
        for (const x of MIC.buf) r += x * x;
        vals.push(Math.sqrt(r / MIC.buf.length));
        if (performance.now() - t0 > 250) {
          MIC.an2.getFloatTimeDomainData(MIC.buf2);
          polyCal(MIC.buf2);
        }
        if (performance.now() - t0 < 700) requestAnimationFrame(st);
        else ok();
      };
      st();
    });
    vals.sort((a, b) => a - b);
    MIC.noise = Math.min(0.02, Math.max(0.002, vals[Math.floor(vals.length * 0.6)] || 0.004));
    polyCalEnd();
    MIC.on = true;
    micLoop();
    return true;
  } catch (e) {
    MIC.on = false;
    return false;
  }
}
function micStop() {
  MIC.on = false;
  if (MIC.sp) {
    try {
      MIC.sp.disconnect();
    } catch (e) {}
    MIC.sp = null;
  }
  cancelAnimationFrame(MIC.raf);
  if (MIC.stream) MIC.stream.getTracks().forEach(t => t.stop());
  MIC.stream = null;
  MIC.cb = null;
  audioMode(false);
}

/* ---------- Basic Pitch (Spotify) : accords reconnus par IA, chargé à la demande ---------- */
const BP = { st: 'off', p: null, model: null, busy: false };
const BP_URL = 'https://cdn.jsdelivr.net/npm/@spotify/basic-pitch@1.0.1';
function bpLoad() {
  if (BP.st === 'ready') return Promise.resolve(true);
  if (BP.p) return BP.p;
  BP.st = 'loading';
  BP.p = (async () => {
    try {
      const mod = await import(BP_URL + '/+esm');
      const BPc = mod.BasicPitch || (mod.default && mod.default.BasicPitch);
      BP.model = new BPc(BP_URL + '/model/model.json');
      await BP.model.evaluateModel(
        new Float32Array(22050),
        () => {},
        () => {}
      );
      BP.st = 'ready';
      return true;
    } catch (e) {
      console.warn(e);
      BP.st = 'fail';
      BP.p = null;
      return false;
    }
  })();
  return BP.p;
}
async function bpTick() {
  if (!MIC.on || MIC.cb !== gameMic || !set.bp || BP.st !== 'ready' || BP.busy || done) return;
  const st = cur();
  if (!st || !MIC.ring || !isPiano() || (st.n.length < 2 && hands !== 'both')) return;
  if (AC.currentTime < MIC.mute || st.n.every(e => got.has(e.m))) return;
  const t0 = AC.currentTime,
    at = idx;
  BP.busy = true;
  try {
    const Rg = MIC.ring,
      N = Rg.length,
      sr = AC.sampleRate,
      len = Math.round(sr * 1),
      src = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const k = (MIC.rp - len + i + N) % N;
      src[i] = (Rg[(k - 1 + N) % N] + 2 * Rg[k] + Rg[(k + 1) % N]) / 4;
    }
    const outN = Math.round((len * 22050) / sr),
      out = new Float32Array(outN),
      q = sr / 22050;
    for (let i = 0; i < outN; i++) {
      const x = i * q,
        j = Math.floor(x),
        f = x - j;
      out[i] = src[j] * (1 - f) + src[Math.min(len - 1, j + 1)] * f;
    }
    const fr = [],
      on = [];
    await BP.model.evaluateModel(
      out,
      (f, o) => {
        fr.push(...f);
        if (o) on.push(...o);
      },
      () => {}
    );
    if (idx !== at) return;
    /* une image Basic Pitch = 256 échantillons à 22 050 Hz ; on ne garde que les attaques
       postérieures au début de l'étape */
    const dt = 256 / 22050,
      from = Math.max(0, Math.floor(fr.length - (t0 - HEAR.stepAt) / dt)),
      a = Math.max(0, fr.length - 26),
      b = Math.max(a + 1, fr.length - 3),
      mx = new Array(88).fill(0),
      mo = new Array(88).fill(0);
    for (let t = a; t < b; t++) {
      const row = fr[t];
      if (row) for (let p = 0; p < 88; p++) if (row[p] > mx[p]) mx[p] = row[p];
    }
    for (let t = from; t < on.length; t++) {
      const row = on[t];
      if (row) for (let p = 0; p < 88; p++) if (row[p] > mo[p]) mo[p] = row[p];
    }
    bpResult(mx, on.length ? mo : null);
  } catch (e) {
    console.warn(e);
  }
  BP.busy = false;
}
/* le réseau valide une note attendue s'il l'entend nettement, avec une attaque depuis le début
   de l'étape, et si l'analyse des harmoniques la voit aussi */
function bpResult(mx, mo) {
  const st = cur();
  if (!st) return;
  st.n.forEach(e => {
    const p = e.m - 21;
    if (p < 0 || p > 87 || got.has(e.m) || cur() !== st) return;
    if (mx[p] > 0.5 && (!mo || mo[p] > 0.35) && polySees(e.m)) submit(e.m, false);
  });
}
setInterval(bpTick, 180);
const MG = { last: null, cand: null, cnt: 0, quiet: 0 };
function gameMic(res, lv, onset) {
  const L = $('mlev');
  if (L) L.style.width = Math.min(46, 4 + lv * 10) + 'px';
  if (!res) {
    if (++MG.quiet > 5) MG.last = null;
    MG.cand = null;
    MG.cnt = 0;
    return;
  }
  if (accHears(res.m)) return;
  MG.quiet = 0;
  if (onset) MG.last = null;
  // piano à deux mains ou accord : c'est l'analyse des harmoniques (poly.js) qui valide
  if (isPiano() && HEAR.ready && cur() && (hands === 'both' || cur().n.length > 1)) return;
  $('mnote').textContent = "J'entends : " + label(res.m);
  if (res.m === MG.cand) MG.cnt++;
  else {
    MG.cand = res.m;
    MG.cnt = 1;
  }
  if (res.m === MG.last || res.p <= 0.75) return;
  const st = cur(),
    right = st && st.n.some(e => pc(e.m) === pc(res.m));
  if (right && MG.cnt === 2) {
    MG.last = res.m;
    submit(res.m, true);
  } else if (!right && MG.cnt === 4 && !(isPiano() && HEAR.ready && heardNearby(res.m))) {
    // fausse note : seulement si elle est nette, stable, et n'est pas une note voisine du
    // morceau qui sonne encore (ou la suivante jouée en avance)
    MG.last = res.m;
    submit(res.m, true);
  }
}
const heardNearby = m =>
  steps.slice(Math.max(0, idx - 3), idx + 2).some(s => s.n.some(e => e.m === m));
async function mic() {
  const b = $('mic');
  if (MIC.on) {
    micStop();
    micOn = false;
    b.classList.remove('on');
    hide('mpill');
    msg('Micro coupé.');
    return;
  }
  msg('Silence une seconde : je règle le micro sur le bruit de la pièce…');
  const ok = await micStart(inst === 'chant' ? voiceMic : gameMic);
  if (!ok) {
    msg(
      "Micro bloqué ici. Dans l'aperçu Claude c'est normal : touche l'instrument à l'écran.",
      'bad'
    );
    return;
  }
  micOn = true;
  b.classList.add('on');
  show('mpill');
  msg(
    inst === 'chant'
      ? "C'est réglé. Écoute la note, puis chante-la."
      : isPiano()
        ? "C'est réglé. Joue normalement, à une ou deux mains : j'écoute toutes les notes."
        : "C'est réglé. Joue la note sur ton instrument."
  );
  if (inst === 'chant' && lvl !== 'pro') setTimeout(guide, 300);
  if (set.bp && BP.st !== 'ready' && inst !== 'chant') {
    $('mnote').textContent = "Chargement de l'IA…";
    const okb = await bpLoad();
    if (MIC.cb !== gameMic) return;
    if (okb) {
      $('mnote').textContent = 'IA prête';
      msg('Réseau de neurones prêt : il aide à reconnaître les accords.', 'ok');
    } else {
      $('mnote').textContent = "J'écoute…";
      msg(
        "Le réseau de neurones n'a pas pu se charger (connexion). L'analyse des harmoniques suffit pour jouer.",
        'bad'
      );
    }
  }
}
let midiOn = false;
async function midi() {
  if (midiOn) return;
  try {
    const acc = await navigator.requestMIDIAccess();
    const hook = () => {
      let n = 0;
      acc.inputs.forEach(i => {
        n++;
        i.onmidimessage = e => {
          const [st, no, v] = e.data;
          if ((st & 0xf0) === 0x90 && v > 0) submit(no, false);
        };
      });
      return n;
    };
    const n = hook();
    acc.onstatechange = hook;
    midiOn = true;
    $('midi').classList.add('on');
    msg(
      n
        ? 'Clavier connecté : joue directement dessus.'
        : 'Branche ton clavier en USB, il sera détecté.'
    );
  } catch (e) {
    msg(
      'Clavier USB indisponible ici. Ça marche dans Chrome ou Edge sur ordinateur et Android.',
      'bad'
    );
  }
}
