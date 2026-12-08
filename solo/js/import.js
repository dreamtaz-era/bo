/* Solo — Import de partitions.
   Un fichier MIDI (.mid) ou MusicXML (.musicxml, .xml, .mxl : l'export de MuseScore, Finale,
   Sibelius, Dorico…) devient un morceau jouable : notes en temps (une noire = 1), main droite et
   main gauche, mesures, levée. Une photo ou un PDF ne contient pas les notes elles-mêmes : il
   faut d'abord le convertir en MusicXML (Audiveris, gratuit sur ordinateur). */

/* enregistre les partitions importées ; faux si la mémoire du navigateur est pleine */
function saveImp() {
  try {
    localStorage.setItem('solo-imp', JSON.stringify(IMP));
    return true;
  } catch (e) {
    return false;
  }
}

/* lit un fichier, quel que soit son format, et renvoie le morceau prêt à jouer */
async function readScore(file) {
  const buf = await file.arrayBuffer(),
    b = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)),
    head = String.fromCharCode(...b),
    base = file.name
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim();
  let raw;
  if (head === 'MThd') raw = readMidi(buf);
  else if (head === 'PK\u0003\u0004') raw = readXml(await unzipXml(buf));
  else {
    if (/^(%PDF|\x89PNG|\xFF\xD8)/.test(head)) {
      // une image de partition : les notes n'y sont que dessinées
      const e = new Error(
        (head[0] === '%' ? 'Ce PDF' : 'Cette image') +
          " ne contient que le dessin des notes, Solo ne peut pas le lire directement. Convertis-le d'abord en MusicXML avec Audiveris (gratuit, sur ordinateur), puis importe le fichier obtenu."
      );
      e.own = 1;
      throw e;
    }
    const txt = new TextDecoder().decode(buf);
    if (!/<score-(partwise|timewise)/.test(txt))
      throw new Error("ce n'est ni un fichier MIDI ni un fichier MusicXML");
    raw = readXml(txt);
  }
  return toPiece(raw, base);
}

/* ---------- MIDI ---------- */
/* notes de toutes les pistes, avec leur piste et leur canal ; tempo, mesure, armure */
function readMidi(buf) {
  const d = new DataView(buf);
  let p = 0;
  const str = n => {
      let r = '';
      for (let i = 0; i < n; i++) r += String.fromCharCode(d.getUint8(p++));
      return r;
    },
    u32 = () => ((p += 4), d.getUint32(p - 4)),
    u16 = () => ((p += 2), d.getUint16(p - 2)),
    vlq = () => {
      let v = 0,
        b;
      do {
        b = d.getUint8(p++);
        v = v * 128 + (b & 127);
      } while (b & 128);
      return v;
    };
  if (str(4) !== 'MThd') throw new Error("ce n'est pas un fichier MIDI");
  const hl = u32();
  u16();
  const nt = u16(),
    div = u16();
  p = 8 + hl;
  if (div & 0x8000) throw new Error('ce fichier MIDI compte le temps en images, pas en mesures');
  const notes = [],
    meters = [],
    out = { flats: false };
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
    const on = {};
    while (p < end) {
      t += vlq();
      let st = d.getUint8(p);
      if (st & 128) p++;
      else st = rs; // « running status » : même commande que la précédente
      if (st === 0xff) {
        const ty = d.getUint8(p++),
          l = vlq(),
          q = p;
        if (ty === 0x58 && l >= 2) meters.push({ t, n: d.getUint8(q), dd: 2 ** d.getUint8(q + 1) });
        else if (ty === 0x59 && l >= 1 && t === 0 && d.getInt8(q) < 0) out.flats = true; // armure en bémols
        p = q + l;
        continue;
      }
      if (st === 0xf0 || st === 0xf7) {
        p += vlq();
        continue;
      }
      rs = st;
      const ty = st >> 4,
        ch = st & 15;
      if (ty === 8 || ty === 9) {
        const n = d.getUint8(p++),
          v = d.getUint8(p++),
          key = ch * 128 + n;
        if (ty === 9 && v > 0) (on[key] = on[key] || []).push(t);
        else {
          const a = on[key] && on[key].shift();
          if (a != null && ch !== 9)
            notes.push({ t: a / div, d: (t - a) / div, m: n, g: k * 16 + ch });
        }
      } else p += ty === 0xc || ty === 0xd ? 1 : 2;
    }
    p = end;
  }
  if (!notes.length) throw new Error('aucune note trouvée');
  // mesures : à partir des changements de chiffrage (4/4 si rien n'est indiqué)
  meters.sort((a, b) => a.t - b.t);
  const last = Math.max(...notes.map(n => n.t + n.d));
  const ms = meters.length ? meters : [{ t: 0, n: 4, dd: 4 }];
  out.ts = ms[0].n + '/' + ms[0].dd;
  out.notes = groupHands(notes);
  out.bars = [];
  const ph = ms.length === 1 ? midiPhase(notes, (ms[0].n * 4) / ms[0].dd) : 0;
  ms.forEach((mt, i) => {
    const len = (mt.n * 4) / mt.dd,
      to = i + 1 < ms.length ? ms[i + 1].t / div : last + len;
    for (let x = mt.t / div + ph; x < to - 1e-6; x += len) out.bars.push(x);
  });
  return out;
}
/* levée : un fichier MIDI ne dit pas où tombent les barres de mesure. Les premiers temps portent
   en général les notes les plus longues et les basses : on cherche le décalage qui en met le plus
   sur les barres, et on ne quitte le zéro que s'il est nettement meilleur */
function midiPhase(notes, len) {
  const W = new Map();
  notes.forEach(n => {
    const k = Math.round((n.t % len) * 12);
    W.set(k, (W.get(k) || 0) + Math.min(n.d, len) * (n.h === 'L' ? 2 : 1));
  });
  let best = 0;
  W.forEach((w, k) => {
    if (w > (W.get(best) || 0)) best = k;
  });
  return (W.get(best) || 0) > 1.5 * (W.get(0) || 0) ? best / 12 : 0;
}

/* main droite, main gauche : chaque piste (ou canal) va entière à une main selon sa hauteur
   moyenne ; s'il n'y en a qu'une, on coupe chaque accord au plus grand écart, sinon au Do du milieu */
function groupHands(notes) {
  const G = new Map();
  notes.forEach(n => (G.get(n.g) || G.set(n.g, []).get(n.g)).push(n));
  const gs = [...G.values()]
    .map(ns => ({ ns, avg: ns.reduce((a, n) => a + n.m, 0) / ns.length }))
    .sort((a, b) => b.avg - a.avg);
  if (gs.length > 1) {
    const hi = gs[0].avg,
      lo = gs[gs.length - 1].avg;
    gs.forEach((g, i) => {
      const h = i === 0 ? 'R' : i === gs.length - 1 ? 'L' : hi - g.avg <= g.avg - lo ? 'R' : 'L';
      g.ns.forEach(n => (n.h = h));
    });
  } else splitByPitch(notes);
  return notes;
}
function splitByPitch(notes) {
  const at = new Map();
  notes.forEach(n => {
    const k = Math.round(n.t * 12);
    (at.get(k) || at.set(k, []).get(k)).push(n);
  });
  for (const ch of at.values()) {
    ch.sort((a, b) => a.m - b.m);
    let cut = 60,
      gap = 0;
    for (let i = 1; i < ch.length; i++) {
      const g = ch[i].m - ch[i - 1].m,
        mid = (ch[i].m + ch[i - 1].m) / 2;
      if (g >= 5 && g > gap && mid > 45 && mid < 76) {
        gap = g;
        cut = ch[i].m;
      }
    }
    ch.forEach(n => (n.h = n.m >= cut ? 'R' : 'L'));
  }
}

/* ---------- MusicXML ---------- */
/* .mxl : une archive zip ; on y cherche la partition (indiquée par META-INF/container.xml) */
async function unzipXml(buf) {
  const d = new DataView(buf);
  let e = buf.byteLength - 22;
  while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('archive .mxl abîmée');
  const n = d.getUint16(e + 10, true),
    files = {};
  let p = d.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    const meth = d.getUint16(p + 10, true),
      size = d.getUint32(p + 20, true),
      nl = d.getUint16(p + 28, true),
      xl = d.getUint16(p + 30, true),
      cl = d.getUint16(p + 32, true),
      off = d.getUint32(p + 42, true),
      name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nl));
    files[name] = { meth, size, off };
    p += 46 + nl + xl + cl;
  }
  const read = async name => {
    const f = files[name];
    if (!f) return null;
    const s = f.off + 30 + d.getUint16(f.off + 26, true) + d.getUint16(f.off + 28, true),
      raw = new Uint8Array(buf, s, f.size);
    if (f.meth === 0) return new TextDecoder().decode(raw);
    const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(ds).text();
  };
  const cont = await read('META-INF/container.xml'),
    root = cont && (cont.match(/full-path="([^"]+)"/) || [])[1];
  const name =
    root || Object.keys(files).find(f => /\.(xml|musicxml)$/i.test(f) && !f.startsWith('META-INF'));
  if (!name) throw new Error("pas de partition dans l'archive");
  return read(name);
}

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/* parcourt les mesures de chaque partie : position dans la mesure (avec les retours en arrière
   entre voix), accords, liaisons de prolongation, levée, portées, accords chiffrés */
function readXml(txt) {
  const doc = new DOMParser().parseFromString(txt, 'application/xml');
  if (doc.querySelector('parsererror') || !doc.querySelector('part'))
    throw new Error('MusicXML illisible');
  if (doc.querySelector('score-timewise')) throw new Error('MusicXML « timewise » non géré');
  const q = (el, s) => el.querySelector(s),
    num = (el, s, def = 0) => {
      const x = el && q(el, s);
      return x ? parseFloat(x.textContent) : def;
    };
  const out = { notes: [], ts: '', bars: [], title: '', composer: '' };
  out.title = (q(doc, 'movement-title') || q(doc, 'work-title') || {}).textContent || '';
  out.composer = (q(doc, 'creator[type="composer"]') || {}).textContent || '';
  const parts = [...doc.querySelectorAll('part')],
    info = parts.map(() => ({ staves: 1, clef: {}, notes: [], chords: [] }));
  parts.forEach((part, pi) => {
    const I = info[pi];
    let div = 1,
      t = 0, // début de la mesure, en noires
      nominal = 4;
    const ties = new Map();
    [...part.querySelectorAll(':scope > measure')].forEach((meas, mi) => {
      let pos = 0,
        max = 0,
        prev = 0;
      for (const el of meas.children) {
        const tag = el.tagName;
        if (tag === 'attributes') {
          div = num(el, 'divisions', div) || div;
          const tm = q(el, 'time');
          if (tm) {
            const bt = num(tm, 'beats', 4),
              bty = num(tm, 'beat-type', 4);
            nominal = (bt * 4) / bty;
            if (pi === 0 && !out.ts) out.ts = bt + '/' + bty;
          }
          I.staves = num(el, 'staves', I.staves);
          el.querySelectorAll('clef').forEach(
            c => (I.clef[c.getAttribute('number') || 1] = (q(c, 'sign') || {}).textContent)
          );
        } else if (tag === 'backup') pos -= num(el, 'duration') / div;
        else if (tag === 'forward') {
          pos += num(el, 'duration') / div;
          max = Math.max(max, pos);
        } else if (tag === 'harmony') {
          const st = q(el, 'root-step');
          if (st)
            I.chords.push({
              t: t + pos + num(el, 'offset') / div,
              m: 48 + ((STEP[st.textContent] + num(el, 'root-alter') + 12) % 12),
            });
        } else if (tag === 'note') {
          if (q(el, 'grace') || q(el, 'cue')) continue; // ornements : pas de durée propre
          const dur = num(el, 'duration') / div,
            chord = !!q(el, 'chord'),
            start = chord ? prev : pos;
          if (!chord) {
            prev = pos;
            pos += dur;
            max = Math.max(max, pos);
          }
          const pit = q(el, 'pitch');
          if (!pit || q(el, 'rest')) continue;
          const alt = num(pit, 'alter'),
            m =
              12 * (num(pit, 'octave') + 1) +
              STEP[(q(pit, 'step') || {}).textContent] +
              Math.round(alt),
            staff = num(el, 'staff', 1),
            tie = [...el.querySelectorAll('tie')].map(x => x.getAttribute('type')),
            key = staff * 200 + m;
          if (!Number.isFinite(m)) continue;
          if (tie.includes('stop') && ties.has(key)) {
            // note liée : on prolonge la précédente
            const n = ties.get(key);
            n.d = t + start + dur - n.t;
            if (!tie.includes('start')) ties.delete(key);
            continue;
          }
          const n = { t: t + start, d: dur, m, staff, ...(alt < 0 ? { fl: 1 } : {}) };
          I.notes.push(n);
          if (tie.includes('start')) ties.set(key, n);
        }
      }
      // levée : une première mesure plus courte que le chiffrage
      const len = max > 0 ? (mi === 0 ? Math.min(max, nominal) : Math.max(max, nominal)) : nominal;
      if (pi === 0 && !(mi === 0 && len < nominal - 1e-6)) out.bars.push(t);
      t += len;
    });
  });
  /* mains : une partie à deux portées est un piano (portée du haut à droite) ; s'il y en a une,
     on ne garde qu'elle (l'accompagnement d'une mélodie chantée, par exemple). Sinon chaque partie
     va à une main selon sa hauteur moyenne ; une mélodie seule va à droite, et ses accords chiffrés,
     s'il y en a, donnent la basse à la main gauche */
  const kb = info.filter(I => I.staves >= 2);
  const use = kb.length ? kb : info.filter(I => I.notes.length);
  if (!use.length) throw new Error('aucune note trouvée');
  if (kb.length) use.forEach(I => I.notes.forEach(n => (n.h = n.staff >= 2 ? 'L' : 'R')));
  else if (use.length > 1) {
    use.forEach((I, i) => I.notes.forEach(n => (n.g = i)));
    groupHands(use.flatMap(I => I.notes));
  } else {
    const I = use[0],
      bass = I.clef[1] === 'F';
    I.notes.forEach(n => (n.h = bass ? 'L' : 'R'));
    if (!bass && I.chords.length) {
      const end = Math.max(...I.notes.map(n => n.t + n.d));
      I.chords.forEach((c, i) => {
        const to = Math.min(i + 1 < I.chords.length ? I.chords[i + 1].t : end, c.t + 4);
        if (to > c.t) I.notes.push({ t: c.t, d: to - c.t, m: c.m, h: 'L' });
      });
    }
  }
  out.notes = use.flatMap(I => I.notes);
  return out;
}

/* ---------- vers un morceau Solo ---------- */
/* temps arrondis aux doubles croches ou aux triolets (ce qui colle le mieux), doublons retirés,
   silence du début enlevé par mesures entières */
function snapT(x) {
  for (const g of [4, 3, 8, 6, 12, 16, 24]) {
    const r = Math.round(x * g) / g;
    if (Math.abs(r - x) < 0.02) return r;
  }
  return Math.round(x * 12) / 12;
}
function toPiece(raw, base) {
  let ev = raw.notes.map(n => {
    const t = snapT(n.t),
      d = Math.max(1 / 12, snapT(n.t + n.d) - t);
    return {
      t,
      m: n.m,
      d,
      h: n.h || (n.m >= 60 ? 'R' : 'L'),
      ...(n.fl || raw.flats ? { fl: 1 } : {}),
    };
  });
  const seen = new Set();
  ev = ev
    .filter(e => e.m >= 21 && e.m <= 108)
    .sort((a, b) => a.t - b.t || a.m - b.m)
    .filter(e => {
      const k = e.t + ':' + e.m;
      return !seen.has(k) && seen.add(k);
    });
  if (!ev.length) throw new Error('aucune note jouable');
  let bars = (raw.bars || []).map(snapT);
  const first = ev[0].t,
    skip = bars.filter(b => b <= first + 1e-6).pop() || 0;
  if (skip > 0) {
    ev.forEach(e => (e.t -= skip));
    bars = bars.map(b => b - skip).filter(b => b >= 0);
  }
  const end = Math.max(...ev.map(e => e.t + e.d));
  bars = bars.filter(b => b < end - 1e-6);
  const [a, b] = (raw.ts || '4/4').split('/').map(Number),
    m = (a * 4) / b || 4,
    t0 = (raw.title || '').trim() || base,
    title = t0.charAt(0).toUpperCase() + t0.slice(1),
    hands = new Set(ev.map(e => e.h)),
    dens = ev.length / end; // notes par temps : une idée de la difficulté
  return {
    id: 'imp' + Date.now(),
    t: title.length > 60 ? title.slice(0, 57) + '…' : title,
    c: (raw.composer || '').trim() || 'Partition importée',
    l: dens < 1.5 ? 1 : dens < 2.5 ? 2 : dens < 4 ? 3 : 4,
    imp: 1,
    wide: 1,
    ts: raw.ts || '4/4',
    m,
    pk: bars.length && bars[0] > 0 ? bars[0] : 0,
    bars: bars.length ? bars : undefined,
    ev,
    nh: hands.size,
  };
}
