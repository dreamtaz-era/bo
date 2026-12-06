/* Solo — Outils : accordeur, métronome, réglages, plein écran */

/* ---------- accordeur ---------- */
const TUN = { hist: [] };
const TSTR = {
  guitare: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'],
  violon: ['E5', 'A4', 'D4', 'G3'],
  piano: ['A4'],
  saxo: ['A4'],
  chant: ['A4'],
};
function tunerView() {
  const S = TSTR[inst];
  $('tstr').innerHTML =
    '<span class="small" style="width:100%;text-align:center">Notes de référence (' +
    INST[inst].n +
    ') :</span>' +
    S.map(
      n =>
        `<button data-ref="${n}">${inst === 'guitare' || inst === 'violon' ? INST[inst].sn[INST[inst].str.indexOf(toM(n))] : inst === 'saxo' ? 'La (Fa♯ écrit)' : nm(toM(n)) + oc(toM(n))}</button>`
    ).join('');
}
function tunerCb(res) {
  if (!res) {
    return;
  }
  if (inst !== 'piano' && inst !== 'chant') {
    tunerGuide(res);
    return;
  }
  TUN.hist.push(res.f);
  if (TUN.hist.length > 6) TUN.hist.shift();
  const f = TUN.hist.slice().sort((a, b) => a - b)[Math.floor(TUN.hist.length / 2)];
  const mf = 69 + 12 * Math.log2(f / 440),
    m = Math.round(mf),
    c = Math.round((mf - m) * 100),
    ok = Math.abs(c) <= 6;
  const t = $('tnote');
  t.textContent = nm(m) + (inst === 'saxo' ? '' : oc(m));
  t.classList.toggle('ok', ok);
  $('tinfo').textContent =
    (ok ? 'Juste ! ' : c < 0 ? 'Trop bas · ' : 'Trop haut · ') +
    (c > 0 ? '+' : '') +
    c +
    ' cents · ' +
    f.toFixed(1) +
    ' Hz' +
    (inst === 'saxo' ? ' · note écrite ' + nm(m + 9) : '');
  $('tneedle').style.transform = `rotate(${Math.max(-50, Math.min(50, c)) * 1.4}deg)`;
}
async function tunerToggle() {
  if (MIC.cb === gameMic || MIC.cb === voiceMic) {
    micStop();
    micOn = false;
  }
  const b = $('tstart');
  if (MIC.on && MIC.cb === tunerCb) {
    micStop();
    b.textContent = "Démarrer l'accordeur";
    $('tinfo').textContent = 'Accordeur arrêté';
    return;
  }
  if (MIC.on) micStop();
  $('tinfo').textContent = 'Silence une seconde, je règle le micro…';
  const ok = await micStart(tunerCb);
  if (!ok) {
    $('tinfo').textContent = "Micro bloqué ici. Une fois l'appli en ligne, il fonctionnera.";
    return;
  }
  b.textContent = 'Arrêter';
  $('tinfo').textContent = 'Joue une note seule';
}
function tunerGuide(res) {
  TUN.hist.push(res.f);
  if (TUN.hist.length > 6) TUN.hist.shift();
  const f = TUN.hist.slice().sort((a, b) => a - b)[Math.floor(TUN.hist.length / 2)];
  const refs = inst === 'saxo' ? [69] : TSTR[inst].map(toM);
  let bi = 0,
    bc = 1e9;
  refs.forEach((m, i) => {
    const c = 1200 * Math.log2(f / (440 * 2 ** ((m - 69) / 12)));
    if (Math.abs(c) < Math.abs(bc)) {
      bc = c;
      bi = i;
    }
  });
  if (inst === 'saxo') {
    const mf = 69 + 12 * Math.log2(f / 440);
    bc = Math.round((mf - Math.round(mf)) * 100);
    const m = Math.round(mf);
    $('tnote').textContent = nm(m + 9);
    $('tinfo').textContent =
      (Math.abs(bc) <= 6
        ? 'Juste ! '
        : bc < 0
          ? 'Trop bas : enfonce un peu le bec · '
          : 'Trop haut : tire un peu le bec · ') +
      (bc > 0 ? '+' : '') +
      bc +
      ' cents (note écrite)';
  } else {
    const c = Math.round(bc);
    if (Math.abs(c) > 600) {
      $('tinfo').textContent = 'Joue une seule corde à vide';
      return;
    }
    $('tnote').textContent = INST[inst].sn[INST[inst].str.indexOf(refs[bi])] || nm(refs[bi]);
    $('tinfo').textContent =
      (Math.abs(c) <= 5
        ? 'Juste ! Passe à la corde suivante · '
        : c < 0
          ? 'Trop bas : resserre la corde · '
          : 'Trop haut : détends la corde · ') +
      (c > 0 ? '+' : '') +
      c +
      ' cents';
    document
      .querySelectorAll('#tstr [data-ref]')
      .forEach((b, k) => b.classList.toggle('cur', k === bi));
    bc = c;
  }
  const ok = Math.abs(bc) <= 6;
  $('tnote').classList.toggle('ok', ok);
  if (ok) {
    const S = stats();
    if (!S.tuner) {
      S.tuner = 1;
      store.set('solo-stats', S);
      checkBadges();
    }
  }
  $('tneedle').style.transform = `rotate(${Math.max(-50, Math.min(50, bc)) * 1.4}deg)`;
}
/* ---------- métronome ---------- */
const MET = { on: false, bpm: 80, bpb: 4, next: 0, beat: 0, timer: 0, taps: [] };
const tempoName = b =>
  b < 60
    ? 'Largo'
    : b < 76
      ? 'Adagio'
      : b < 108
        ? 'Andante'
        : b < 120
          ? 'Moderato'
          : b < 168
            ? 'Allegro'
            : 'Presto';
function metView() {
  $('mbpm').textContent = MET.bpm;
  $('mname').textContent = tempoName(MET.bpm);
  $('mrange').value = MET.bpm;
  $('mbeats').innerHTML = '<i></i>'.repeat(MET.bpb);
  document
    .querySelectorAll('[data-bpb]')
    .forEach(b => b.setAttribute('aria-pressed', +b.dataset.bpb === MET.bpb));
}
function metTick() {
  while (MET.next < AC.currentTime + 0.12) {
    const b = MET.beat % MET.bpb,
      t = MET.next,
      o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.value = b ? 1000 : 1600;
    o.connect(g);
    g.connect(MASTER);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    o.start(t);
    o.stop(t + 0.07);
    setTimeout(
      () =>
        document.querySelectorAll('#mbeats i').forEach((e, k) => e.classList.toggle('on', k === b)),
      Math.max(0, (t - AC.currentTime) * 1000)
    );
    MET.next += 60 / MET.bpm;
    MET.beat++;
  }
}
function metToggle() {
  if (MET.on) {
    MET.on = false;
    clearInterval(MET.timer);
    $('mstart').textContent = 'Démarrer';
    document.querySelectorAll('#mbeats i').forEach(e => e.classList.remove('on'));
    return;
  }
  ac();
  MET.on = true;
  MET.next = AC.currentTime + 0.08;
  MET.beat = 0;
  MET.timer = setInterval(metTick, 25);
  $('mstart').textContent = 'Arrêter';
}
function metTap() {
  const n = performance.now();
  MET.taps = MET.taps.filter(t => n - t < 3000);
  MET.taps.push(n);
  if (MET.taps.length > 1) {
    const d = (MET.taps[MET.taps.length - 1] - MET.taps[0]) / (MET.taps.length - 1);
    MET.bpm = Math.max(40, Math.min(208, Math.round(60000 / d)));
    metView();
  }
}
/* ---------- réglages ---------- */
function setsView() {
  document.querySelectorAll('[data-set]').forEach(b => {
    const [k, v] = b.dataset.set.split(':');
    b.setAttribute('aria-pressed', String(set[k]) === v);
  });
}
/* ---------- plein écran ---------- */
function immToggle() {
  const on = !document.body.classList.contains('imm');
  document.body.classList.toggle('imm', on);
  try {
    if (on && document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().catch(() => {});
    else if (!on && document.fullscreenElement) document.exitFullscreen();
  } catch (e) {}
  setTimeout(staff, 50);
}
