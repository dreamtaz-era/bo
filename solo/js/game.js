/* Solo — Le jeu : chargement du morceau, consignes, notes jouées, résultats, rythme, boucle */

/* ---------- chargement et consignes ---------- */
function load() {
  stopAll();
  document.body.dataset.inst = inst;
  steps = build();
  document.body.classList.toggle('stf', hasStaff());
  let wa = 0,
    wb = 1e9;
  if (LOOP.on && steps.length) {
    const A = Math.min(LOOP.a, steps.length - 1),
      B = Math.min(Math.max(LOOP.b, A), steps.length - 1),
      o = steps[A].t;
    wa = o;
    wb = steps[B].t + steps[B].d;
    steps = steps.slice(A, B + 1).map(x => ({ ...x, t: x.t - o }));
    const l = steps[steps.length - 1];
    total = l.t + l.d;
  }
  if (SEG.on && !LOOP.on) {
    const o = SEG.a;
    wa = o;
    wb = SEG.b;
    steps = steps
      .filter(x => x.t >= SEG.a - 1e-6 && x.t < SEG.b - 1e-6)
      .map(x => ({ ...x, t: x.t - o }));
    total = SEG.b - SEG.a;
  }
  ACC.ev = accEvents()
    .filter(e => e.t >= wa - 1e-6 && e.t < wb - 1e-6)
    .map(e => ({ ...e, t: e.t - wa }));
  {
    const S0 = ALL()[song];
    STF = {
      m: S0.m || 0,
      pk: S0.pk || 0,
      ts: S0.ts || '',
      off: wa,
      bars: S0.bars || null,
      bs: S0.bars ? new Set(S0.bars.map(x => Math.round(x * 1000))) : null,
    };
  }
  EA = {};
  TIM = [];
  ACC.lt = 0;
  ACC.beat = 0.75;
  Object.assign(VOC, { h: [], brk: false, lm: null, since: 0, wm: null, ws: 0, q: 0, ok: false });
  if (MIC.on && (MIC.cb === gameMic || MIC.cb === voiceMic))
    MIC.cb = inst === 'chant' ? voiceMic : gameMic;
  $('loopb').classList.toggle('on', LOOP.on);
  idx = 0;
  got = new Set();
  errs = 0;
  hits = 0;
  missed = {};
  errAt = 0;
  t0 = 0;
  done = false;
  combo = 0;
  best = 0;
  gain = 0;
  hide('res');
  store.set('solo-last', { id: ALL()[song].id, inst });
  $('pStaff').hidden = !hasStaff();
  $('next').hidden = lvl !== 'easy';
  hide('combo');
  $('ctl').innerHTML =
    (lvl === 'pro'
      ? '<button class="btn primary" id="start">Démarrer</button><button class="btn" id="listen">Écouter</button>'
      : '<button class="btn blue" id="listen">Écouter</button><button class="btn" id="restart">Rejouer</button><button class="btn" id="spd" aria-label="Vitesse d\'écoute">×' +
        String(SPD).replace('.', ',') +
        '</button>') +
    (inst === 'chant'
      ? '<button class="btn" id="gnote" aria-label="Donner la note">Note</button>'
      : '') +
    '<button class="btn' +
    (micOn ? ' on' : '') +
    '" id="mic">Micro</button>' +
    (navigator.requestMIDIAccess && inst !== 'chant'
      ? '<button class="btn' + (midiOn ? ' on' : '') + '" id="midi">USB</button>'
      : '') +
    (ACC.ev.length
      ? '<button class="btn' + (set.acc ? ' on' : '') + '" id="accb">Accomp.</button>'
      : '');
  msg(
    lvl === 'pro'
      ? inst === 'chant'
        ? 'Appuie sur Démarrer : 4 temps, puis chante en rythme.'
        : 'Appuie sur Démarrer : 4 temps, puis joue en rythme.'
      : inst === 'chant'
        ? 'Écoute la note, puis chante-la : ta voix dessine la ligne jaune.'
        : grand() && hands === 'both'
          ? 'Deux couleurs en même temps ? Appuie sur les deux.'
          : "Touche l'instrument pour jouer."
  );
  if (isPiano() || inst === 'chant' || ACC.ev.length) ac();
  view();
  stage();
  if (inst === 'chant') {
    if (!MIC.on) mic();
    else if (lvl !== 'pro') setTimeout(guide, 400);
  }
}
function msg(t, c) {
  const e = $('msg');
  e.className = 'msg' + (c ? ' ' + c : '');
  e.textContent = t;
}
function hintNote(m, h, f, fl) {
  const I = INST[inst];
  if (isPiano())
    return `${h === 'L' ? 'Main gauche' : 'Main droite'} : ${fl ? nm(m + 1) + '♭' + oc(m + 1) : nm(m) + oc(m)}${f ? ' · doigt ' + f : ''}`;
  if (inst === 'chant') return `Chante ${label(m)}`;
  if (inst === 'saxo')
    return `Note écrite ${nm(m + 9)}${fing(m + 9).includes('oct') ? " (clé d'octave)" : ''}`;
  const p = pos(m, I.str);
  if (!p) return '';
  return inst === 'guitare'
    ? `Corde ${I.sn[p.i]}, ${p.f ? 'case ' + p.f : 'à vide'}`
    : `Corde de ${I.sn[p.i]}, ${p.f ? 'doigt ' + vfinger(p.f) : 'à vide'}`;
}
function chordName(ms) {
  const p = [...new Set(ms.map(pc))].sort((a, b) => a - b);
  for (const r of p) {
    const S = q => q.length === p.length && q.every(x => p.includes(x % 12));
    if (S([r, r + 4, r + 7])) return 'Accord de ' + NAMES[r];
    if (S([r, r + 3, r + 7])) return 'Accord de ' + NAMES[r] + ' mineur';
  }
  return ms.map(m => label(m)).join('+');
}
const stepTxt = n =>
  !isPiano() && n.length > 2
    ? chordName(n.map(e => e.m)).replace('Accord de ', '')
    : [...n]
        .sort((a, b) => b.m - a.m)
        .map(e => labE(e))
        .join('+');
function hintAll(ns) {
  if (!isPiano() || ns.length < 2)
    return ns.map(e => hintNote(e.m, e.h, lvl !== 'pro' && e.f, isFl(e))).join(' · ');
  return ['R', 'L']
    .map(h => {
      const a = ns.filter(e => (e.h === 'L') === (h === 'L'));
      if (!a.length) return '';
      return (
        (h === 'L' ? 'Main gauche : ' : 'Main droite : ') +
        a
          .map(
            e =>
              (isFl(e) ? nm(e.m + 1) + '♭' + oc(e.m + 1) : nm(e.m) + oc(e.m)) +
              (lvl !== 'pro' && e.f ? ' (' + e.f + ')' : '')
          )
          .join(' + ')
      );
    })
    .filter(Boolean)
    .join(' · ');
}
function stage() {
  if (!running) $('bar').style.width = (idx / steps.length) * 100 + '%';
  const st = cur(),
    big = $('big');
  if (isPiano() && KBW && st && st.n.some(e => e.m < KBW.a || e.m > KBW.z)) view();
  const c = $('combo');
  c.hidden = combo < 3;
  c.textContent = 'Série ×' + combo;
  if (st) {
    const ns = [...st.n].sort((a, b) => b.m - a.m);
    big.classList.toggle('sm', ns.length > 1 && names());
    if (!isPiano() && ns.length > 2) {
      big.classList.add('sm');
      big.textContent = chordName(ns.map(e => e.m));
    } else if (names())
      big.innerHTML =
        ns.length > 1
          ? ns.map(e => labE(e)).join(' + ')
          : `${labE(ns[0])}<sub>${inst === 'saxo' ? '' : oc(written(ns[0].m))}</sub>`;
    else big.textContent = lvl === 'pro' ? '♪' : '?';
    $('hint').textContent =
      !isPiano() && ns.length > 2
        ? 'Accord : appuie sur tous les ronds bleus'
        : names()
          ? hintAll(ns)
          : lvl === 'pro'
            ? `Note ${idx + 1} sur ${steps.length}`
            : disp === 'fing'
              ? isPiano()
                ? 'Suis les notes qui tombent'
                : inst === 'chant'
                  ? 'Pose ta voix sur la barre bleue'
                  : 'Suis le repère bleu'
              : 'Lis la partition';
    $('next').innerHTML = steps
      .slice(idx, idx + 8)
      .map(x => `<span>${stepTxt(x.n)}</span>`)
      .join('');
  }
  mark();
  staff();
}

/* ---------- jouer : bonne note, erreur, fin du morceau ---------- */
function flash(m, cls) {
  $('view')
    .querySelectorAll(`[data-m="${m}"]`)
    .forEach(e => {
      e.classList.add(cls);
      setTimeout(() => e.classList.remove(cls), 280);
    });
}
function shake() {
  const b = $('big');
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
}
function popXP(n) {
  const p = $('pop');
  p.textContent = '+' + n;
  p.classList.remove('go');
  void p.offsetWidth;
  p.classList.add('go');
}
const PRAISE = ['Bien !', 'Oui !', 'Parfait.', 'Super !', 'Continue !', 'Bravo !', 'Nickel.'];
function good() {
  if (cur()) cur().n.forEach(e => trackNote(e.m, true));
  if (lvl !== 'pro') accStep();
  hits++;
  combo++;
  best = Math.max(best, combo);
  const n = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
  gain += n;
  popXP(n);
  msg(
    combo >= 10 && combo % 5 === 0
      ? 'Série de ' + combo + ', incroyable !'
      : combo >= 5 && combo % 5 === 0
        ? 'Série de ' + combo + ' !'
        : PRAISE[Math.floor(Math.random() * PRAISE.length)],
    'ok'
  );
}
function advance() {
  idx++;
  errAt = 0;
  got = new Set();
  if (idx >= steps.length) finish();
  else {
    stage();
    if (inst === 'chant' && lvl === 'easy') setTimeout(guide, 140);
  }
}
function miss() {
  EA[idx] = (EA[idx] || 0) + 1;
  const t = todo()[0] || cur().n[0];
  missed[t.m] = (missed[t.m] || 0) + 1;
  trackNote(t.m, false);
}
function take(m, fromMic) {
  const st = cur();
  if (fromMic) return st.n.some(e => e.m % 12 === m % 12) ? true : null;
  if (!st.n.some(e => e.m === m)) return null;
  got.add(m);
  return st.n.every(e => got.has(e.m));
}
function submit(m, fromMic) {
  if (done || !cur()) return;
  if (lvl === 'pro') {
    if (!running) return;
    const now = (performance.now() - tS) / 1000;
    const r = take(m, fromMic);
    if (r !== null) {
      if (now < tl[idx].s - 0.3) {
        got.delete(m);
        msg('Trop tôt, attends le temps.', 'bad');
        return;
      }
      flash(m, 'h');
      if (r) {
        const dv = now - tl[idx].s - (fromMic ? (inst === 'chant' ? 0.16 : 0.08) : 0);
        TIM.push(dv);
        good();
        msg(
          Math.abs(dv) <= 0.06
            ? 'Pile dans le temps !'
            : dv < 0
              ? 'Un peu en avance (' + Math.round(-dv * 1000) + ' ms)'
              : 'Un peu en retard (' + Math.round(dv * 1000) + ' ms)',
          Math.abs(dv) <= 0.12 ? 'ok' : ''
        );
        advance();
      } else stage();
      return;
    }
    const nx = steps[idx + 1];
    if (
      nx &&
      now >= tl[idx + 1].s - 0.3 &&
      nx.n.some(e => (fromMic ? e.m % 12 === m % 12 : e.m === m))
    ) {
      miss();
      errs++;
      combo = 0;
      idx++;
      errAt = 0;
      got = new Set();
      submit(m, fromMic);
      return;
    }
    errs++;
    combo = 0;
    miss();
    flash(m, 'x');
    msg(`Raté : tu as joué ${label(m)}.`, 'bad');
    shake();
    stage();
    return;
  }
  if (!t0) t0 = Date.now();
  const r = take(m, fromMic);
  if (r === true) {
    flash(m, 'h');
    good();
    advance();
  } else if (r === false) {
    flash(m, 'h');
    msg("Bien, et l'autre touche !", 'ok');
    stage();
  } else {
    errs++;
    errAt++;
    combo = 0;
    miss();
    flash(m, 'x');
    if (set.vib && navigator.vibrate)
      try {
        navigator.vibrate([25, 40, 25]);
      } catch (_) {}
    const need = todo()
      .map(e => label(e.m))
      .join(' + ');
    msg(
      lvl === 'easy' || errAt >= 2
        ? `Tu as joué ${label(m)}, il faut ${need}.`
        : 'Pas cette note, essaie encore.',
      'bad'
    );
    shake();
    stage();
  }
}
function proStart() {
  if (running) {
    stopAll();
    load();
    return;
  }
  load();
  ac();
  t0 = Date.now();
  const beat = 60 / bpm;
  tl = steps.map(s => ({ s: s.t * beat, e: (s.t + s.d) * beat }));
  const T = total * beat;
  const now = AC.currentTime + 0.1,
    nb = 4 + Math.ceil(total),
    evs = [];
  for (let b = 0; b < nb; b++)
    evs.push({ at: now + b * beat, fn: w => click(AC.currentTime + w, b % 4 === 0) });
  if (accOn()) {
    ACC.bus = AC.createGain();
    ACC.bus.connect(MASTER);
    const z = now + 4 * beat,
      bus = ACC.bus;
    ACC.ev.forEach(e =>
      evs.push({
        at: z + e.t * beat,
        fn: w => play(e.m, e.d * beat * 0.95, w, 'piano', { v: 0.55, nomute: 1, acc: 1, bus }),
      })
    );
  }
  schedule('pro', evs);
  tS = performance.now() + 100 + 4 * beat * 1000;
  running = true;
  let started = false;
  $('start').textContent = 'Arrêter';
  $('start').classList.add('stop');
  const tick = () => {
    if (!running) return;
    const now = (performance.now() - tS) / 1000;
    if (now < 0) {
      $('big').classList.remove('sm');
      $('big').textContent = Math.ceil(-now / beat);
      $('hint').textContent = 'Prépare-toi…';
    } else {
      let lost = false;
      while (idx < steps.length && now > tl[idx].e + 0.12) {
        miss();
        errs++;
        combo = 0;
        idx++;
        got = new Set();
        lost = true;
      }
      if (idx >= steps.length) {
        finish();
        return;
      }
      if (lost) {
        msg('Note manquée, rattrape le rythme.', 'bad');
        stage();
      } else if (!started) {
        started = true;
        msg('À toi !');
        stage();
      }
      $('bar').style.width = Math.min(100, (now / T) * 100) + '%';
    }
    raf2 = requestAnimationFrame(tick);
  };
  stage();
  tick();
}
function finish() {
  done = true;
  running = false;
  cancelAnimationFrame(raf2);
  $('bar').style.width = '100%';
  mark();
  staff();
  if (LOOP.on) {
    const acc = Math.round(
      lvl === 'pro' ? (hits / steps.length) * 100 : (hits / Math.max(1, hits + errs)) * 100
    );
    LOOP.pass++;
    addXP(gain);
    logSession(Math.round((Date.now() - t0) / 1000), hits);
    let t = 'Passage ' + LOOP.pass + ' : ' + acc + ' %';
    if (lvl === 'pro' && LOOP.acc && acc >= 90 && bpm < 200) {
      bpm += 5;
      save();
      t += ' · tempo ' + bpm;
    }
    toast(t);
    setTimeout(() => {
      if (!$('play').hidden && LOOP.on) {
        if (lvl === 'pro') proStart();
        else load();
      }
    }, 1200);
    return;
  }
  const acc = Math.round(
      lvl === 'pro' ? (hits / steps.length) * 100 : (hits / Math.max(1, hits + errs)) * 100
    ),
    sec = Math.round((Date.now() - t0) / 1000),
    s = ALL()[song],
    stars = starsOf(acc);
  const bst = store.get('solo-best') || {},
    key = inst + '-' + s.id + '-' + lvl + (isPiano() && hands !== 'both' ? '-' + hands : ''),
    rec = !SEG.on && (bst[key] == null || acc > bst[key]);
  if (rec) {
    bst[key] = acc;
    store.set('solo-best', bst);
  }
  gain += stars * 10;
  addXP(gain);
  const streak = markDay(),
    p = prog();
  if (!s.rev) seen(s, stars);
  logSession(sec, hits);
  {
    const S = stats();
    if (lvl === 'pro' && stars === 3) S.pro3 = 1;
    if (isPiano() && hands === 'both' && stars >= 2) S.two = 1;
    if (inst === 'chant' && !s.les && !s.rev && stars >= 2) S.voice = 1;
    store.set('solo-stats', S);
  }
  setTimeout(checkBadges, 600);
  $('bstars').innerHTML = [1, 2, 3].map(n => STAR(stars >= n)).join('');
  $('rt').textContent =
    stars === 3
      ? 'Parfait !'
      : stars === 2
        ? 'Très bien joué !'
        : stars === 1
          ? 'Bien joué !'
          : 'Morceau terminé';
  const RT = rhy(),
    WP = SEG.on ? null : weakPass();
  $('stats').innerHTML =
    `<div class="a"><b>${acc} %</b><small>justesse</small></div><div class="x"><b>+${gain}</b><small>XP et diamants</small></div>` +
    (RT
      ? `<div><b>${RT.pr} %</b><small>dans le temps</small></div>`
      : `<div><b>${streak} j</b><small>série</small></div>`);
  const worst = Object.entries(missed).sort((a, b) => b[1] - a[1])[0];
  let t = '<strong>Ton prof :</strong> ';
  t +=
    stars === 3
      ? isPiano() && hands !== 'both'
        ? 'Cette main est en place. Essaie les deux mains ensemble. '
        : lvl === 'easy'
          ? 'Aucune hésitation. Passe en Intermédiaire, sans les noms des notes. '
          : lvl === 'mid'
            ? 'Tu lis bien. Tente le niveau Pro, en rythme. '
            : 'Solide, même en rythme. Monte le tempo de 10. '
      : stars === 2
        ? "Plus qu'une étoile pour le parfait. Rejoue-le maintenant, tant que tu l'as en tête. "
        : stars === 1
          ? lvl === 'pro'
            ? 'Le rythme est dur à tenir : baisse le tempo. '
            : isPiano() && hands === 'both'
              ? 'Travaille chaque main seule, puis rassemble. '
              : 'Tu as la mélodie, il reste quelques notes à caler. '
          : "C'est normal de chercher au début. Écoute le morceau, puis réessaie" +
            (lvl !== 'easy' ? ' en Facile. ' : '. ');
  if (worst) {
    const w = +worst[0],
      h = steps.flatMap(x => x.n).find(e => e.m === w)?.h;
    t += `Note à travailler : <strong>${label(w)}</strong> (${hintNote(w, h).toLowerCase()}). `;
  }
  if (RT)
    t +=
      Math.abs(RT.mu) <= 0.04 && RT.sd <= 0.09
        ? 'Rythme solide : tu es bien dans le temps. '
        : RT.mu < -0.04
          ? `Tu te précipites : en moyenne ${Math.round(-RT.mu * 1000)} ms en avance. Attends le clic du métronome. `
          : RT.mu > 0.04
            ? `Tu traînes un peu : en moyenne ${Math.round(RT.mu * 1000)} ms en retard. Prépare la note suivante pendant que tu joues celle-ci. `
            : "Ton tempo varie d'une note à l'autre : baisse le tempo et compte les temps à voix haute. ";
  if (WP)
    t += `Passage à retravailler : <strong>${WP.lab}</strong> (${WP.n} erreurs). Reprends-le en boucle, lentement, jusqu'à 3 fois sans faute, puis rejoue tout le morceau. `;
  if (best >= 5) t += `Ta meilleure série : ${best} notes d'affilée. `;
  t +=
    p.dxp >= GOAL
      ? 'Objectif du jour atteint !'
      : 'Encore ' + (GOAL - p.dxp) + ' XP pour ton objectif du jour.';
  const nl = $('nextl');
  nl.hidden = true;
  if (s.exo) {
    const L = EXO.filter(x => x.inst === s.inst),
      nx = L[L.indexOf(s) + 1];
    if (stars >= 2 && nx) {
      nl.hidden = false;
      nl.dataset.s = exoIdx(nx.g);
      t = '<strong>Exercice réussi.</strong> ' + t;
    } else if (stars < 2)
      t =
        '<strong>Vise 2 étoiles : refais-le plus lentement, la précision avant la vitesse.</strong> ' +
        t;
  }
  if (s.les) {
    const C = COURSE[s.inst],
      nx = C.l[s.n];
    if (stars >= 2 && nx) {
      nl.hidden = false;
      nl.dataset.s = lesIdx(nx.g);
      t =
        '<strong>Leçon validée.</strong> ' +
        (nx.u !== s.u ? 'Nouvelle unité débloquée : ' + C.u[nx.u].t + '. ' : '') +
        t;
    } else if (stars < 2)
      t = '<strong>Il faut 2 étoiles (80 %) pour débloquer la leçon suivante.</strong> ' + t;
    else t = '<strong>Tu as terminé tout le parcours !</strong> ' + t;
  }
  if (SEG.on) {
    const P = planFor(s),
      D = planDone(s),
      i = P.st.findIndex(x => x.k === SEG.k),
      nx = P.st[i + 1];
    if (stars >= 2 && !D.includes(SEG.k)) {
      const A = store.get('solo-plan') || {};
      A[planKey(s)] = D.concat(SEG.k);
      store.set('solo-plan', A);
    }
    t =
      (stars >= 2
        ? '<strong>Étape réussie : ' + SEG.lab + '.</strong> '
        : "<strong>Il faut 2 étoiles pour valider l'étape « " +
          SEG.lab +
          ' ».</strong> Rejoue-la : la répétition lente est la clé. ') + t;
    if (stars >= 2 && nx) {
      nl.hidden = false;
      delete nl.dataset.s;
      nl.dataset.stage = nx.k;
      nl.textContent = 'Étape suivante : ' + nx.t;
    } else if (stars >= 2 && !nx)
      t = '<strong>Tu as terminé tout le plan de ce morceau. Bravo !</strong> ' + t;
  } else {
    delete nl.dataset.stage;
    nl.textContent = s.exo ? 'Exercice suivant' : 'Leçon suivante';
  }
  $('prof').innerHTML = t;
  {
    const dn = $('dayn');
    dn.hidden = true;
    const nx = dayAfter();
    if (nx) {
      dn.hidden = false;
      dn.dataset.dayi = nx.i;
      dn.textContent = nx.lab;
    }
    const fb = $('fixb');
    fb.hidden = !WP;
    if (WP) {
      fb.dataset.a = WP.a;
      fb.dataset.b = WP.b;
      fb.textContent = 'Travailler ' + WP.lab;
    }
  }
  const cf = $('conf');
  cf.innerHTML = '';
  if (stars >= 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const C = ['#ff5a36', '#2f6bff', '#ff3d8b', '#ffc21a', '#19c37d'];
    for (let i = 0; i < 28; i++)
      cf.innerHTML += `<i style="left:${Math.random() * 100}%;background:${C[i % 5]};animation-delay:${Math.random() * 0.5}s"></i>`;
  }
  const b = $('start');
  if (b) {
    b.textContent = 'Démarrer';
    b.classList.remove('stop');
  }
  // la fenêtre de fin s'ouvre sous le doigt qui vient de jouer la dernière note : elle ignore les
  // appuis pendant un court instant, sinon le même geste déclenche un de ses boutons
  $('res').classList.add('wait');
  setTimeout(() => $('res').classList.remove('wait'), 700);
  show('res');
}

/* ---------- mesures, rythme et passage difficile ---------- */
let STF = { m: 0, pk: 0, ts: '', off: 0, bars: null, bs: null },
  EA = {},
  TIM = [],
  KBW = null;
const barOf = t => {
  if (STF.bars) {
    const x = t + STF.off + 1e-6,
      B = STF.bars;
    let lo = 0,
      hi = B.length;
    while (lo < hi) {
      const md = (lo + hi) >> 1;
      if (B[md] <= x) lo = md + 1;
      else hi = md;
    }
    return lo - 1;
  }
  return Math.floor((t + STF.off - STF.pk) / STF.m + 1e-6);
};
const isBar = b =>
  STF.bs
    ? STF.bs.has(Math.round((b + STF.off) * 1000))
    : STF.m
      ? Math.abs((((b + STF.off - STF.pk) % STF.m) + STF.m) % STF.m) < 1e-6
      : b % 4 === 0;
function rhy() {
  if (lvl !== 'pro' || TIM.length < 4) return null;
  const n = TIM.length,
    mu = TIM.reduce((a, b) => a + b, 0) / n,
    sd = Math.sqrt(TIM.reduce((a, b) => a + (b - mu) ** 2, 0) / n);
  return { mu, sd, pr: Math.round((TIM.filter(x => Math.abs(x) <= 0.1).length / n) * 100) };
}
function weakPass() {
  const N = steps.length,
    W = Math.min(8, N);
  if (N < W + 3) return null;
  let bs = 0,
    ba = -1;
  for (let a = 0; a + W <= N; a++) {
    let k = 0;
    for (let i = a; i < a + W; i++) k += EA[i] || 0;
    if (k > bs) {
      bs = k;
      ba = a;
    }
  }
  if (bs < 2) return null;
  let a = ba,
    b = ba + W - 1;
  while (a < b && !EA[a]) a++;
  while (b > a && !EA[b]) b--;
  while (b - a < 3) {
    if (a > 0) a--;
    if (b - a < 3 && b < N - 1) b++;
    if (a === 0 && b === N - 1) break;
  }
  let lab;
  if (STF.m) {
    const ma = Math.max(1, barOf(steps[a].t) + 1),
      mb = Math.max(1, barOf(steps[b].t) + 1);
    lab = ma === mb ? 'la mesure ' + ma : 'les mesures ' + ma + ' à ' + mb;
  } else lab = 'les notes ' + (a + 1) + ' à ' + (b + 1);
  return { a, b, n: bs, lab };
}

/* ---------- boucle sur un passage ---------- */
const LOOP = { on: false, a: 0, b: 7, acc: 1, pass: 0 };
function fullSteps() {
  const tt = total,
    f = build();
  total = tt;
  return f;
}
function loopOpen() {
  const full = fullSteps(),
    N = full.length;
  $('lra').max = N;
  $('lrb').max = N;
  if (!LOOP.on) {
    LOOP.a = Math.min(idx, N - 1);
    LOOP.b = Math.min(N - 1, LOOP.a + 7);
  }
  $('lra').value = LOOP.a + 1;
  $('lrb').value = LOOP.b + 1;
  loopPrev(full);
  document
    .querySelectorAll('[data-lacc]')
    .forEach(b => b.setAttribute('aria-pressed', +b.dataset.lacc === LOOP.acc));
  $('loff').hidden = !LOOP.on;
  show('loopov');
}
function loopPrev(full) {
  full = full || fullSteps();
  let a = +$('lra').value - 1,
    b = +$('lrb').value - 1;
  if (b < a) {
    b = a;
    $('lrb').value = b + 1;
  }
  $('la').textContent = a + 1;
  $('lb').textContent = b + 1;
  $('lprev').textContent = full
    .slice(a, b + 1)
    .map(x => stepTxt(x.n))
    .join(' · ');
}
