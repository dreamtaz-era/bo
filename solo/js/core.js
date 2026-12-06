/* Solo — Outils de base : stockage, réglages, noms et écriture des notes.
   Les notes sont des numéros MIDI (60 = Do central). Un morceau s'écrit en texte :
   "C4:2 D#4:.5 C3+E3+G3:4 R:1" = note:durée en temps, accord avec +, silence avec R. */

/* ---------- stockage (localStorage, protégé si indisponible) ---------- */
const $ = id => document.getElementById(id);
const show = id => ($(id).hidden = false),
  hide = id => ($(id).hidden = true);
const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
  remove(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  },
};
/* clés de progression, effacées par « Effacer ma progression »
   (les réglages solo-set et les partitions importées solo-imp sont gardés) */
const PROGRESS_KEYS = [
  'solo-best',
  'solo-prog',
  'solo-last',
  'solo-stats',
  'solo-weak',
  'solo-seen',
  'solo-plan',
  'solo-day',
  'solo-gem',
  'solo-badges',
];

/* ---------- réglages ---------- */
const set = Object.assign(
  { nota: 'do', sens: 2, vib: 1, test: 1, bp: 1, synth: 0, acc: 1, voice: 'grave' },
  store.get('solo-set') || {}
);
const saveSet = () => store.set('solo-set', set);

/* ---------- noms des notes ---------- */
const NOTES_EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTES_FR = ['Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
let NAMES = NOTES_FR;
const applyNota = () => {
  NAMES = set.nota === 'c' ? NOTES_EN : NOTES_FR;
};
applyNota();
const pc = m => ((m % 12) + 12) % 12; // classe de hauteur 0..11
const nm = m => NAMES[pc(m)]; // nom affiché : « Ré# »
const oc = m => Math.floor(m / 12) - 1; // octave : 60 → 4
const mn = m => NOTES_EN[pc(m)] + oc(m); // nom écrit : 61 → « C#4 »

/* ---------- écriture des morceaux ---------- */
const toM = n => {
  if (n === 'R') return null;
  const r = /^([A-G])(#|b)?(\d)$/.exec(n);
  const acc = r[2] === '#' ? 1 : r[2] === 'b' ? -1 : 0;
  return 12 * (+r[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[r[1]] + acc;
};
/* durée « 1/3 » (triolet) ou « .5 » */
const num = x => (x.includes('/') ? x.split('/').reduce((a, b) => a / b) : +x);
/* "C4+E4:2" → { ms: [60, 64], fl: [false, false], d: 2 } (fl = écrite en bémol) */
const parse = s =>
  s
    .trim()
    .split(/\s+/)
    .map(t => {
      const [n, d] = t.split(':');
      const ns = n === 'R' ? [] : n.split('+');
      return { ms: ns.map(toM), fl: ns.map(x => /^[A-G]b\d$/.test(x)), d: num(d || '1') };
    });
const durS = s => parse(s).reduce((a, n) => a + n.d, 0);
/* transpose de k demi-tons */
const tr = (s, k) =>
  s
    .split(' ')
    .map(t => {
      const [n, d] = t.split(':');
      if (n === 'R') return t;
      const ns = n.split('+').map(x => mn(toM(x) + k));
      return ns.join('+') + (d ? ':' + d : '');
    })
    .join(' ');
const rep = (s, n) => Array(n).fill(s).join(' ');

/* gammes : montée puis descente, dernière note de chaque sens tenue 2 temps */
const MAJ = [2, 2, 1, 2, 2, 2, 1],
  NMIN = [2, 1, 2, 2, 1, 2, 2];
function scl(root, st = MAJ, oct = 1) {
  let m = toM(root);
  const up = [m];
  for (let o = 0; o < oct; o++)
    for (const x of st) {
      m += x;
      up.push(m);
    }
  const dn = [...up].reverse().slice(1);
  const line = ms => ms.slice(0, -1).map(mn).join(' ') + ' ' + mn(ms[ms.length - 1]) + ':2';
  return line(up) + ' ' + line(dn);
}
/* doigtés de gamme au piano (main droite, main gauche, gamme de Fa) */
const FRH = '1 2 3 1 2 3 4 5 4 3 2 1 3 2 1',
  FLH = '5 4 3 2 1 3 2 1 2 3 1 2 3 4 5',
  FRHF = '1 2 3 4 1 2 3 4 3 2 1 4 3 2 1';
const SG = id => SONGS.find(s => s.id === id);
const HN = { right: ', main droite', left: ', main gauche', both: ', 2 mains' };
