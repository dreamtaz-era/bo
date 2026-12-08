/* Solo — Événements : clics, clavier, démarrage de l'appli */

/* Actions des boutons, dans l'ordre : la première règle qui correspond s'applique.
   '#id' vise un bouton par son id, 'clé' vise un bouton qui porte data-clé. */
const startLoop = (a, b) => {
  Object.assign(LOOP, { a, b, on: true, pass: 0 });
  load();
};
const ACTIONS = [
  /* accueil, instruments, partitions importées */
  ['i', t => ((inst = t.dataset.i), save(), home())],
  ['del', t => (IMP.splice(+t.dataset.del, 1), saveImp(), home())],
  [
    '#hfsave',
    () => {
      // clé d'un compte Hugging Face gratuit : gardée sur le téléphone, envoyée seulement à Hugging Face
      const v = $('hftok').value.trim(),
        msg = $('impmsg');
      if (v && !/^hf_\w{20,}$/.test(v))
        return (msg.textContent =
          'Cette clé ne ressemble pas à une clé Hugging Face : elle commence par hf_.');
      if (v) localStorage.setItem('solo-hf', v);
      else localStorage.removeItem('solo-hf');
      $('hftok').value = '';
      $('hfbox').hidden = true;
      msg.textContent = v ? 'Clé enregistrée. Importe de nouveau ton image.' : 'Clé effacée.';
    },
  ],
  /* apprendre pas à pas, séance du jour */
  ['stage', t => stageStart(t.dataset.stage)],
  ['#planb', () => planView()],
  ['#planx', () => hide('planov')],
  ['dayi', t => dayOpen(+t.dataset.dayi)],
  /* boutique */
  ['#xpc', () => (shopView(), show('shopov'))],
  ['shop', () => (shopView(), show('shopov'))],
  ['#shopx', () => hide('shopov')],
  ['buy', t => buy(t.dataset.buy, +t.dataset.p)],
  [
    'use',
    t => {
      const [k, v] = t.dataset.use.split(':');
      WAL.use[k] = v;
      walSave();
      shopView();
      if (k === 'snd') prevSnd(v);
    },
  ],
  ['prev', t => prevSnd(t.dataset.prev)],
  /* jeu : passage difficile, accompagnement, note de départ du chant */
  [
    '#fixb',
    t => {
      hide('res');
      startLoop(+t.dataset.a, +t.dataset.b);
      toast(t.textContent.replace('Travailler', 'Boucle :'));
    },
  ],
  [
    '#accb',
    t => {
      set.acc = set.acc ? 0 : 1;
      saveSet();
      t.classList.toggle('on', !!set.acc);
      if (!set.acc) busOff('bus');
      toast(set.acc ? 'Accompagnement activé' : 'Accompagnement coupé');
    },
  ],
  ['#gnote', () => cur() && play(cur().n[0].m, 1.1, 0, 'piano')],
  /* ouvrir un morceau, une leçon ou un quiz */
  [
    's',
    t => {
      DAY.cur = null;
      song = +t.dataset.s;
      if (t.id === 'cont') {
        const l = store.get('solo-last');
        if (l && INST[l.inst]) {
          inst = l.inst;
          save();
        }
      }
      const it = ALL()[song];
      if (it.q || it.gen) openQuiz(it);
      else go('setup');
    },
  ],
  /* quiz */
  ['qo', t => qAnswer(+t.dataset.qo)],
  ['#qnext', () => qNext()],
  ['#qplay', () => qPlay()],
  ['#qslide', () => qSlide()],
  ['#qre', () => openQuiz(Q.it)],
  ['ex', t => playEx(Q.it.sl[Q.sl].ex[+t.dataset.ex].n)],
  /* préparation de la séance, onglets */
  ['h', t => ((uHands = hands = t.dataset.h), save(), setup())],
  ['tab', t => ((tab = t.dataset.tab), save(), home())],
  /* réglages */
  ['#gear', () => (setsView(), show('sets'))],
  ['#setclose', () => (hide('sets'), home())],
  [
    'set',
    t => {
      const [k, v] = t.dataset.set.split(':');
      set[k] = k === 'nota' || k === 'voice' ? v : +v;
      saveSet();
      applyNota();
      if (k === 'synth' && !set.synth && SMP.st !== 'ready') {
        SMP.st = 'off';
        smpLoad();
      }
      setsView();
      home();
    },
  ],
  [
    '#reset',
    t => {
      if (t.dataset.c) {
        // tout l'état en mémoire (diamants, séance du jour…) vient de ces clés : on recharge
        PROGRESS_KEYS.forEach(store.remove);
        location.reload();
      } else {
        t.dataset.c = 1;
        t.textContent = 'Appuie encore pour confirmer';
      }
    },
  ],
  /* accordeur et métronome */
  ['#tstart', () => tunerToggle()],
  [
    'ref',
    t => {
      ac();
      play(toM(t.dataset.ref), 1.6, 0, inst === 'guitare' || inst === 'violon' ? inst : 'piano');
    },
  ],
  ['mb', t => ((MET.bpm = Math.max(40, Math.min(208, MET.bpm + +t.dataset.mb))), metView())],
  ['bpb', t => ((MET.bpb = +t.dataset.bpb), metView())],
  ['#mstart', () => metToggle()],
  ['#mtap', () => metTap()],
  ['#imm', () => immToggle()],
  ['#landb', () => landToggle()],
  ['tun', () => (tunerView(), show('tunov'))],
  [
    '#tclose',
    () => {
      if (MIC.cb === tunerCb) {
        micStop();
        $('tstart').textContent = "Démarrer l'accordeur";
      }
      hide('tunov');
    },
  ],
  /* profil, révision */
  ['#profb', () => (profView(), show('profov'))],
  ['#profx', () => hide('profov')],
  [
    'rev',
    () => {
      const it = revItem();
      if (!it) return;
      REV = [it];
      song = ALL().length - 1;
      go('setup');
    },
  ],
  /* boucle sur un passage */
  ['#loopb', () => loopOpen()],
  ['#lclose', () => hide('loopov')],
  [
    'lacc',
    t => {
      LOOP.acc = +t.dataset.lacc;
      document
        .querySelectorAll('[data-lacc]')
        .forEach(b => b.setAttribute('aria-pressed', +b.dataset.lacc === LOOP.acc));
    },
  ],
  [
    '#lgo',
    () => {
      const a = +$('lra').value - 1;
      hide('loopov');
      startLoop(a, Math.max(a, +$('lrb').value - 1));
      toast('Boucle : notes ' + (LOOP.a + 1) + ' à ' + (LOOP.b + 1));
    },
  ],
  ['#loff', () => ((LOOP.on = false), hide('loopov'), load())],
  /* barre du jeu */
  [
    '#spd',
    t => {
      // vitesse d'écoute : plus lent pour apprendre, plus rapide pour entendre le vrai tempo
      const V = [1, 0.75, 0.5, 1.25, 1.5];
      SPD = V[(V.indexOf(SPD) + 1) % V.length];
      t.textContent = '×' + String(SPD).replace('.', ',');
    },
  ],
  ['d', t => ((disp = t.dataset.d), save(), setup())],
  ['l', t => ((uLvl = lvl = t.dataset.l), save(), setup())],
  ['#go', () => (go('play'), load())],
  ['#listen', () => listen()],
  ['#restart', () => load()],
  ['#again', () => load()],
  ['#mic', () => mic()],
  ['#midi', () => midi()],
  ['#start', () => proStart()],
];
const matches = (t, k) => (k[0] === '#' ? t.id === k.slice(1) : k in t.dataset);

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) return go(g.dataset.go);
  const t = e.target.closest('button');
  const rule = t && ACTIONS.find(([k]) => matches(t, k));
  if (rule) rule[1](t);
});

/* son : réveil du moteur audio à chaque geste, et au retour dans l'appli */
for (const t of ['touchend', 'click', 'keydown'])
  document.addEventListener(t, () => audioWake(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => document.hidden || audioWake(false));

/* curseurs */
$('lra').addEventListener('input', () => loopPrev());
$('lrb').addEventListener('input', () => loopPrev());
$('mrange').addEventListener('input', e => {
  MET.bpm = +e.target.value;
  metView();
});
$('bpm').addEventListener('input', e => {
  bpm = +e.target.value;
  $('bpmv').textContent = bpm + ' bpm';
  save();
});

/* touches de l'instrument à l'écran */
$('view').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-m]');
  if (!b) return;
  e.preventDefault();
  if (set.vib && navigator.vibrate)
    try {
      navigator.vibrate(10);
    } catch (_) {}
  const m = +b.dataset.m;
  play(m);
  submit(m, false);
});

/* import d'une partition : image, PDF, MIDI ou MusicXML */
$('file').addEventListener('change', async e => {
  const f = e.target.files[0];
  if (!f) return;
  const out = $('impmsg');
  out.textContent = 'Lecture de la partition…';
  try {
    const s = await readScore(f, t => (out.textContent = t));
    IMP.push(s);
    if (!saveImp()) {
      IMP.pop();
      throw new Error(
        'plus de place dans la mémoire du téléphone : supprime une partition importée'
      );
    }
    home();
    $('hfbox').hidden = true;
    const ms = (s.bars || []).length;
    out.textContent =
      `« ${s.t} » est ajouté : ${s.ev.length} notes${s.nh > 1 ? ', main droite et main gauche' : ''}${ms ? ', ' + ms + ' mesures à ' + s.ts : ''}.` +
      (s.omr
        ? " Lu sur une image : écoute-le une fois, l'IA peut se tromper sur quelques notes."
        : '');
  } catch (err) {
    out.textContent = err.own
      ? err.message
      : 'Impossible de lire ce fichier : ' + err.message + '.';
    $('hfbox').hidden = !err.quota;
  }
  e.target.value = '';
});

/* rotation de l'écran : on redessine le clavier, on conseille le paysage si besoin */
addEventListener('resize', () => {
  if ($('play').hidden) return;
  const was = isLay();
  applyLayout();
  if (was !== isLay() || (isPiano() && KBW)) relayout();
  if (isPiano()) {
    const W = $('view').querySelectorAll('.wk').length;
    $('rot').hidden = !(W > 14 && !isLay() && innerHeight > innerWidth);
  }
});

home();
