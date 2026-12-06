/* Solo — Import de fichiers MIDI */
const saveImp = () => store.set('solo-imp', IMP);
function readMidi(buf) {
  const d = new DataView(buf);
  let p = 0;
  const str = n => {
    let r = '';
    for (let i = 0; i < n; i++) r += String.fromCharCode(d.getUint8(p++));
    return r;
  };
  const u32 = () => {
      const v = d.getUint32(p);
      p += 4;
      return v;
    },
    u16 = () => {
      const v = d.getUint16(p);
      p += 2;
      return v;
    };
  const vlq = () => {
    let v = 0,
      b;
    do {
      b = d.getUint8(p++);
      v = v * 128 + (b & 127);
    } while (b & 128);
    return v;
  };
  if (str(4) !== 'MThd') throw new Error('pas un fichier MIDI');
  const hl = u32();
  u16();
  const nt = u16(),
    div = u16();
  p = 8 + hl;
  if (div & 0x8000) throw new Error('format de temps non géré');
  const tracks = [];
  for (let k = 0; k < nt && p + 8 <= d.byteLength; k++) {
    const id = str(4),
      len = u32(),
      end = Math.min(p + len, d.byteLength);
    if (id !== 'MTrk') {
      p = end;
      continue;
    }
    let t = 0,
      rs = 0;
    const on = {},
      notes = [];
    while (p < end) {
      t += vlq();
      let st = d.getUint8(p);
      if (st & 128) p++;
      else st = rs;
      if (st === 0xff) {
        p++;
        const l = vlq();
        p += l;
        continue;
      }
      if (st === 0xf0 || st === 0xf7) {
        const l = vlq();
        p += l;
        continue;
      }
      rs = st;
      const ty = st >> 4,
        ch = st & 15;
      if (ty === 8 || ty === 9) {
        const n = d.getUint8(p++),
          v = d.getUint8(p++),
          key = ch + '-' + n;
        if (ty === 9 && v > 0) (on[key] = on[key] || []).push(t);
        else {
          const a = on[key] && on[key].shift();
          if (a != null && ch !== 9) notes.push({ t: a, m: n, dt: t - a });
        }
      } else p += ty === 0xc || ty === 0xd ? 1 : 2;
    }
    p = end;
    if (notes.length) tracks.push(notes);
  }
  if (!tracks.length) throw new Error('aucune note trouvée');
  const q = x => Math.round((x / div) * 4) / 4,
    avg = tr => tr.reduce((a, n) => a + n.m, 0) / tr.length;
  tracks.sort((a, b) => avg(b) - avg(a));
  const ev = [];
  tracks.forEach((tr, k) =>
    tr.forEach(n =>
      ev.push({
        t: q(n.t),
        m: n.m,
        d: Math.max(0.25, q(n.dt)),
        h:
          tracks.length > 1
            ? k === 0
              ? 'R'
              : k === 1
                ? 'L'
                : n.m >= 60
                  ? 'R'
                  : 'L'
            : n.m >= 60
              ? 'R'
              : 'L',
      })
    )
  );
  const seen = new Set();
  return ev
    .filter(e => {
      const k = e.t + '-' + e.m;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => a.t - b.t);
}
