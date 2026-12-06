/* Solo — Construction des morceaux : étapes à jouer, doigtés, positions sur l'instrument */

/* ---------- construction du morceau ---------- */
function fitShift(ms, I) {
  let b = 0,
    bs = 1e9;
  for (let k = -3; k <= 3; k++) {
    const s = k * 12,
      out = ms.filter(m => m + s < I.lo || m + s > I.hi).length,
      sc = out * 100 + Math.abs(k);
    if (sc < bs) {
      bs = sc;
      b = s;
    }
  }
  return b;
}
function build() {
  const s = ALL()[song],
    I = INST[inst];
  let ev = [],
    tot = 0;
  const add = (str, h, fs) => {
    let t = 0,
      k = 0;
    const F = fs ? fs.split(/\s+/).map(Number) : null;
    parse(str).forEach(n => {
      n.ms.forEach((m, j) =>
        ev.push({
          t,
          m,
          d: n.d,
          h,
          f: F && n.ms.length === 1 ? F[k] : 0,
          ...(n.fl[j] ? { fl: 1 } : {}),
        })
      );
      if (n.ms.length === 1) k++;
      t += n.d;
    });
    tot = Math.max(tot, t);
  };
  const want = h =>
    isPiano() ? hands === 'both' || (hands === 'right') === (h === 'R') : h === 'R';
  if (s.ev) {
    ev = s.ev.filter(e => want(e.h)).map(e => ({ ...e }));
    if (!ev.length) ev = s.ev.map(e => ({ ...e }));
    tot = Math.max(...s.ev.map(e => e.t + e.d));
  } else {
    if (want('R')) add(s.s, 'R', s.rf);
    if (want('L') && s.lh) add(s.lh, 'L', s.lf);
  }
  if (s.wr) ev.forEach(e => (e.m -= 9));
  const FULL = {
      piano: [36, 84],
      guitare: [40, 79],
      violon: [55, 88],
      saxo: [51, 76],
      chant: [36, 84],
    }[inst],
    wd = isPiano() && s.wide,
    lo = s.fix ? FULL[0] : wd ? 21 : I.lo,
    hi = s.fix ? FULL[1] : wd ? 108 : I.hi;
  if (!isPiano()) {
    if (!s.poly) {
      const top = {};
      ev.forEach(e => {
        if (!top[e.t] || e.m > top[e.t].m) top[e.t] = e;
      });
      ev = Object.values(top);
    }
    if (inst === 'chant') {
      const [a, z] = VWIN(),
        c = (a + z) / 2;
      let bk = 0,
        bs = 1e9;
      for (let k = -2; k <= 1; k++) {
        const ms = ev.map(e => e.m + 12 * k).sort((x, y) => x - y),
          out = ms.filter(m => m < a || m > z).length,
          med = ms[ms.length >> 1] || c,
          sc = out * 10 + Math.abs(med - c) * 0.3;
        if (sc < bs) {
          bs = sc;
          bk = k;
        }
      }
      CHSH = 12 * bk;
      ev.forEach(e => (e.m += CHSH));
    } else if (!s.fix) {
      const sh = fitShift(
        ev.map(e => e.m),
        I
      );
      ev.forEach(e => (e.m += sh));
    }
  }
  ev.forEach(e => {
    while (e.m < lo) e.m += 12;
    while (e.m > hi) e.m -= 12;
  });
  if (isPiano() && s.les) {
    const RP = [
        { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 },
        { 67: 1, 69: 2, 71: 3, 72: 4, 74: 5 },
      ],
      LP = [
        { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 },
        { 43: 5, 45: 4, 47: 3, 48: 2, 50: 1 },
      ];
    const r = ev.filter(e => e.h === 'R'),
      l = ev.filter(e => e.h === 'L');
    if (!s.rf && r.length) {
      const M = RP.find(M => r.every(e => M[e.m]));
      if (M) r.forEach(e => (e.f = M[e.m]));
    }
    if (!s.lf && l.length) {
      const M = LP.find(M => l.every(e => M[e.m]));
      if (M) l.forEach(e => (e.f = M[e.m]));
    }
  }
  ev.sort((a, b) => a.t - b.t || a.m - b.m);
  const st = [];
  ev.forEach(e => {
    const l = st[st.length - 1];
    if (l && Math.abs(l.t - e.t) < 1e-6) {
      if (!l.n.some(x => x.m === e.m)) l.n.push(e);
    } else st.push({ t: e.t, n: [e] });
  });
  st.forEach((x, i) => (x.d = (st[i + 1] ? st[i + 1].t : tot) - x.t));
  total = tot;
  return st;
}

/* ---------- notes : positions, nom affiché, portée ---------- */
function pos(m, strs) {
  let b = null;
  const max = strs.length === 4 ? 7 : 12;
  strs.forEach((s, i) => {
    const f = m - s;
    if (f >= 0 && f <= max && (!b || f < b.f)) b = { i, f };
  });
  return b;
}
const vfinger = f => ['0', '1', '1', '2', '2', '3', '4', '4'][f];
let CHSH = 0;
const VWIN = () => (set.voice === 'aigue' ? [57, 76] : [45, 64]);
const written = m =>
  inst === 'saxo' ? m + 9 : inst === 'guitare' ? m + 12 : inst === 'chant' ? m - CHSH : m;
const NOV = [
    'bach',
    'elise',
    'ent',
    'joie2',
    'douce2',
    'green2',
    'amazing2',
    'minuet',
    'turque',
    'nacht',
    'matin',
    'elise_c',
    'ent_c',
    'canon_c',
    'riff',
    'pulse',
  ],
  okSong = s => inst !== 'chant' || !NOV.includes(s.id);
const label = m => nm(written(m));
const isFl = e => e.fl && inst !== 'saxo',
  labE = e => (isFl(e) ? nm(written(e.m) + 1) + '♭' : label(e.m));
const isW = m => ![1, 3, 6, 8, 10].includes(pc(m));
const LET = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6],
  SH = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const dia = w => oc(w) * 7 + LET[pc(w)];
const hasStaff = () => disp !== 'fing',
  hasFing = () => disp !== 'staff';
const names = () => lvl === 'easy' || (lvl === 'mid' && errAt >= 2);
const showHL = () =>
  hasFing() && (lvl === 'easy' || disp === 'fing' || (lvl === 'mid' && errAt >= 2));
const cur = () => steps[idx];
const todo = () => (cur() ? cur().n.filter(e => !got.has(e.m)) : []);
