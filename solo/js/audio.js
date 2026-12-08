/* Solo — Son : synthés, piano réaliste, lecture du morceau, accompagnement */

/* ---------- synthés ---------- */
let AC, MASTER;
const PW = {},
  KS = {};
/* iPhone : sans ce réglage, le bouton silencieux coupe le son de l'appli ;
   avec le micro allumé, il faut le mode « lecture et enregistrement » */
const audioMode = rec => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = rec ? 'play-and-record' : 'playback';
  } catch (e) {}
};
const ac = () => {
  if (!AC) {
    audioMode(MIC.on);
    AC = new (window.AudioContext || window.webkitAudioContext)();
    MASTER = AC.createDynamicsCompressor();
    MASTER.connect(AC.destination);
    setTimeout(smpLoad, 60);
  }
  // « interrupted » : iPhone après un appel, une alarme ou un passage en arrière-plan
  if (AC.state === 'suspended' || AC.state === 'interrupted') AC.resume().catch(() => {});
  return AC;
};
/* appelé à chaque geste de l'élève : l'iPhone n'autorise le son qu'après un vrai geste
   (doigt relevé, clic), et le coupe parfois en cours de route */
function audioWake(create = true) {
  if (!AC && !create) return;
  const c = ac();
  if (!audioWake.done) {
    try {
      const s = c.createBufferSource(); // un son muet joué pendant le geste débloque l'audio
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
      audioWake.done = true;
    } catch (e) {}
  }
}
/* programmation au fil de l'eau : les notes à venir sont confiées au moteur audio par
   paquets d'une seconde et demie. Tout un morceau d'un coup (plus de 1 000 notes pour une
   pièce complète) peut faire décrocher le son de l'iPhone. */
const SCH = {};
function schedule(key, evs) {
  unschedule(key);
  const q = evs.slice().sort((a, b) => a.at - b.at);
  let i = 0;
  const pump = () => {
    const now = AC.currentTime;
    while (i < q.length && q[i].at < now + 1.5) {
      q[i].fn(Math.max(0, q[i].at - now));
      i++;
    }
    SCH[key] = i < q.length ? setTimeout(pump, 250) : null;
  };
  pump();
}
function unschedule(key) {
  clearTimeout(SCH[key]);
  SCH[key] = null;
}
function ksBuf(m) {
  if (KS[m]) return KS[m];
  const sr = AC.sampleRate,
    f = 440 * 2 ** ((m - 69) / 12),
    N = Math.max(2, Math.round(sr / f)),
    len = Math.floor(sr * 2),
    b = AC.createBuffer(1, len, sr),
    d = b.getChannelData(0),
    ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let p = 0;
  const damp = 0.997 - Math.max(0, m - 55) * 0.0003;
  for (let i = 0; i < len; i++) {
    const nx = (p + 1) % N,
      v = (ring[p] + ring[nx]) * 0.5 * damp;
    d[i] = ring[p];
    ring[p] = v;
    p = nx;
  }
  return (KS[m] = b);
}
function pw(k) {
  if (PW[k]) return PW[k];
  const n = 18,
    re = new Float32Array(n),
    im = new Float32Array(n);
  for (let h = 1; h < n; h++)
    im[h] =
      k === 'piano'
        ? h === 1
          ? 1
          : 0.55 / Math.pow(h, 1.4)
        : k === 'organ'
          ? [0, 1, 0.75, 0.55, 0.45, 0, 0.3, 0, 0.22][h] || 0
          : (h % 2 ? 1 : 0.6) / h;
  return (PW[k] = AC.createPeriodicWave(re, im));
}
/* ---------- piano réaliste ---------- */
/* Salamander Grand Piano (Alexander Holm, CC-BY 3.0) : une note sur trois, transposée */
const SMP = { st: 'off', b: {} },
  SMPN = [
    'A1',
    'C2',
    'Ds2',
    'Fs2',
    'A2',
    'C3',
    'Ds3',
    'Fs3',
    'A3',
    'C4',
    'Ds4',
    'Fs4',
    'A4',
    'C5',
    'Ds5',
    'Fs5',
    'A5',
    'C6',
    'Ds6',
    'Fs6',
    'A6',
    'C7',
  ];
function smpLoad() {
  if (SMP.st !== 'off' || set.synth || !AC) return;
  SMP.st = 'loading';
  Promise.all(
    SMPN.map(k =>
      fetch('piano/' + k + '.mp3')
        .then(r => {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        })
        .then(a => new Promise((ok, ko) => AC.decodeAudioData(a, ok, ko)))
        .then(b => {
          SMP.b[toM(k.replace('s', '#'))] = b;
        })
    )
  )
    .then(() => {
      SMP.st = 'ready';
    })
    .catch(e => {
      console.warn('piano', e);
      SMP.st = 'fail';
    });
}
function smpNear(m) {
  let k = null,
    bd = 99;
  for (const x in SMP.b) {
    const d = Math.abs(m - x);
    if (d < bd) {
      bd = d;
      k = +x;
    }
  }
  return k;
}

/* ---------- lecture des notes ---------- */
function busOff(n) {
  const b = ACC[n];
  if (!b) return;
  ACC[n] = null;
  try {
    b.gain.setTargetAtTime(0, AC.currentTime, 0.03);
    setTimeout(() => {
      try {
        b.disconnect();
      } catch (e) {}
    }, 300);
  } catch (e) {}
}
function play(m, dur = 0.45, when = 0, tb = inst, o = {}) {
  try {
    if (tb === 'chant') tb = 'piano';
    const c = ac(),
      t = c.currentTime + when,
      f = 440 * 2 ** ((m - 69) / 12),
      g = c.createGain(),
      out = o.bus || MASTER;
    if (o.v != null) {
      const vg = c.createGain();
      vg.gain.value = o.v;
      g.connect(vg);
      vg.connect(out);
    } else g.connect(out);
    let end;
    const SN = o.snd || WAL.use.snd;
    if (tb === 'piano' && SN && SN !== 'piano' && SNDF[SN])
      end = SNDF[SN](c, g, f, t, Math.max(dur, 0.3));
    else if (tb === 'piano' && SMP.st === 'ready' && !set.synth) {
      const k = smpNear(m),
        sN = c.createBufferSource();
      sN.buffer = SMP.b[k];
      sN.playbackRate.value = 2 ** ((m - k) / 12);
      sN.connect(g);
      const hold = Math.max(dur, 0.3);
      g.gain.setValueAtTime(1.25, t);
      g.gain.setTargetAtTime(0, t + hold, 0.16);
      end = t + hold + 0.9;
      sN.start(t, 0.008);
      sN.stop(end + 0.1);
    } else if (tb === 'guitare') {
      const sN = c.createBufferSource(),
        lp = c.createBiquadFilter();
      sN.buffer = ksBuf(m);
      lp.type = 'lowpass';
      lp.frequency.value = 4200;
      sN.connect(lp);
      lp.connect(g);
      const hold = Math.max(dur, 0.35);
      g.gain.setValueAtTime(0.6, t);
      g.gain.setTargetAtTime(0, t + hold, 0.22);
      end = t + hold + 1.1;
      sN.start(t);
      sN.stop(end);
    } else {
      const o = c.createOscillator(),
        lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      o.frequency.value = f;
      o.connect(lp);
      lp.connect(g);
      if (tb === 'piano') {
        o.setPeriodicWave(pw('piano'));
        lp.frequency.setValueAtTime(Math.min(10000, f * 14), t);
        lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2.5), t + 1.4);
        const hold = Math.max(dur, 0.3);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.34, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.14, t + 0.28);
        g.gain.setTargetAtTime(0, t + hold, 0.2);
        end = t + hold + 1;
      } else if (tb === 'saxo') {
        o.setPeriodicWave(pw('saxo'));
        lp.frequency.value = 2000;
        lp.Q.value = 1.5;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.05);
        g.gain.setValueAtTime(0.2, t + dur);
        end = t + dur + 0.14;
        g.gain.linearRampToValueAtTime(0, end);
      } else {
        o.type = 'sawtooth';
        lp.frequency.value = 2800;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.15, t + 0.09);
        g.gain.setValueAtTime(0.15, t + dur);
        end = t + dur + 0.16;
        g.gain.linearRampToValueAtTime(0, end);
        const l = c.createOscillator(),
          lg = c.createGain();
        l.frequency.value = 5.5;
        lg.gain.setValueAtTime(0, t);
        lg.gain.linearRampToValueAtTime(f * 0.006, t + 0.3);
        l.connect(lg);
        lg.connect(o.frequency);
        l.start(t);
        l.stop(end);
      }
      o.start(t);
      o.stop(end + 0.05);
    }
    if (o.acc) ACC.on.push({ m, a: t, z: t + Math.max(dur, 0.3) + 0.15 });
    if (!o.nomute) MIC.mute = Math.max(MIC.mute, end - 0.6);
  } catch (e) {
    console.warn('son', e);
  }
}
function click(t, acc) {
  const c = ac(),
    o = c.createOscillator(),
    g = c.createGain();
  o.frequency.value = acc ? 1500 : 1000;
  o.connect(g);
  g.connect(MASTER);
  g.gain.setValueAtTime(0.4, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.start(t);
  o.stop(t + 0.06);
  clicks.push(o);
}

function listen() {
  if (running) return;
  if (playing) {
    clearTimeout(playing);
    playing = null;
    unschedule('listen');
    busOff('lbus');
    $('listen').textContent = 'Écouter';
    $('listen').classList.remove('stop');
    stage();
    return;
  }
  ac();
  // écoute : au tempo écrit sur la partition importée s'il est connu, sinon à 90 à la noire
  const beat = 60 / (lvl === 'pro' ? bpm : (ALL()[song].bpm || 90) * SPD),
    from = done ? 0 : idx,
    t0s = steps[from] ? steps[from].t : 0;
  const seq = steps.slice(from);
  lsT = performance.now();
  lsFrom = t0s;
  lsBeat = beat;
  busOff('lbus');
  ACC.lbus = AC.createGain();
  ACC.lbus.connect(MASTER);
  const lb = ACC.lbus;
  const base = AC.currentTime + 0.05,
    evs = [];
  seq.forEach(st =>
    st.n.forEach(e =>
      evs.push({
        at: base + (st.t - t0s) * beat,
        fn: w => play(e.m, e.d * beat * 0.9, w, inst, { bus: lb }),
      })
    )
  );
  if (accOn())
    ACC.ev.forEach(e => {
      if (e.t >= t0s - 1e-6 || from === 0)
        evs.push({
          at: base + Math.max(0, e.t - t0s) * beat,
          fn: w => play(e.m, e.d * beat * 0.95, w, 'piano', { v: 0.55, bus: lb }),
        });
    });
  schedule('listen', evs);
  $('listen').textContent = 'Stop';
  $('listen').classList.add('stop');
  let k = 0;
  const step = () => {
    if (k >= seq.length) {
      playing = null;
      $('listen').textContent = 'Écouter';
      $('listen').classList.remove('stop');
      stage();
      return;
    }
    seq[k].n.forEach(e => flash(e.m, e.h === 'L' && isPiano() && hands === 'both' ? 'tl' : 't'));
    k++;
    playing = setTimeout(
      step,
      ((seq[k] ? seq[k].t : seq[k - 1].t + seq[k - 1].d) - seq[k - 1].t) * beat * 1000
    );
  };
  step();
}

/* ---------- accompagnement : Solo joue l'autre partie ---------- */
const ACC = { ev: [], on: [], bus: null, lbus: null, beat: 0.75, lt: 0, ld: 0 };
function accEvents() {
  const s = ALL()[song];
  if (!s || (isPiano() && hands === 'both')) return [];
  const want = h => (isPiano() ? (hands === 'left' ? h === 'R' : h === 'L') : h === 'L');
  let ev = [];
  if (s.ev) ev = s.ev.filter(e => want(e.h)).map(e => ({ t: e.t, m: e.m, d: e.d }));
  else {
    const add = str => {
      let t = 0;
      parse(str).forEach(n => {
        n.ms.forEach(m => ev.push({ t, m, d: n.d }));
        t += n.d;
      });
    };
    if (want('R') && s.s) add(s.s);
    if (want('L') && s.lh) add(s.lh);
  }
  if (s.wr) ev.forEach(e => (e.m -= 9));
  return ev;
}
const accOn = () => !!set.acc && ACC.ev.length > 0;
function accStep() {
  if (!accOn() || !cur()) return;
  const st = cur(),
    now = performance.now() / 1000;
  if (ACC.lt && ACC.ld > 0) {
    const b = (now - ACC.lt) / ACC.ld;
    if (b > 0.2 && b < 2.5) ACC.beat = Math.min(1.1, Math.max(0.32, ACC.beat * 0.6 + b * 0.4));
  }
  ACC.lt = now;
  ACC.ld = st.d;
  const a = idx === 0 ? -1e9 : st.t,
    z = st.t + st.d;
  ACC.ev.forEach(e => {
    if (e.t >= a - 1e-6 && e.t < z - 1e-6)
      play(e.m, e.d * ACC.beat * 0.95, Math.max(0, e.t - st.t) * ACC.beat, 'piano', {
        v: 0.55,
        nomute: 1,
        acc: 1,
      });
  });
}
function accHears(m) {
  if (!ACC.on.length || !AC) return false;
  const t = AC.currentTime;
  ACC.on = ACC.on.filter(x => x.z > t - 1);
  return ACC.on.some(x => x.m === m && t >= x.a - 0.03 && t <= x.z);
}
