/* Solo — Écrans : navigation, accueil, parcours, préparation de la séance */

/* ---------- navigation et accueil ---------- */
function go(v) {
  hide('qfoot');
  ['tunov', 'profov', 'loopov', 'sets', 'shopov'].forEach(k => ($(k).hidden = true));
  if (v !== 'play') {
    LOOP.on = false;
    SEG.on = false;
  }
  ['planov'].forEach(k => ($(k).hidden = true));
  if (v !== 'play') {
    if (MIC.cb === gameMic || MIC.cb === voiceMic) {
      micStop();
      micOn = false;
      hide('mpill');
    }
    document.body.classList.remove('imm');
  }
  if (v === 'play' && MET.on) metToggle();
  if (MIC.cb === tunerCb && v !== 'home') micStop();
  ['home', 'setup', 'play', 'quiz'].forEach(s => ($(s).hidden = s !== v));
  hide('res');
  if (v !== 'play') stopAll();
  applyLayout();
  if (v === 'home') home();
  if (v === 'setup') setup();
  scrollTo(0, 0);
}
function stopAll() {
  running = false;
  cancelAnimationFrame(raf2);
  clicks.forEach(o => {
    try {
      o.stop();
    } catch (e) {}
  });
  clicks = [];
  if (playing) {
    clearTimeout(playing);
    playing = null;
  }
  unschedule('listen');
  unschedule('pro');
  busOff('bus');
  busOff('lbus');
}
function heroView() {
  document.body.dataset.inst = inst;
  $('heroIc').innerHTML = ICON[inst];
  $('heroN').textContent = INST[inst].n;
  const C = COURSE[inst].l,
    ok = C.filter(l => lesStars(l) >= 2).length;
  $('heroL').textContent = ok
    ? ok + ' leçon' + (ok > 1 ? 's' : '') + ' validée' + (ok > 1 ? 's' : '') + ' sur ' + C.length
    : C.length + " leçons t'attendent";
  $('heroSw').innerHTML = Object.entries(INST)
    .map(
      ([k, v]) =>
        `<button data-i="${k}" aria-pressed="${k === inst}">${ICON[k]}<span>${v.n}</span></button>`
    )
    .join('');
}
function home() {
  const p = prog();
  heroView();
  dayView();
  $('profb').innerHTML =
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21a8 8 0 0116 0z" fill="currentColor"/></svg>Niv. ' +
    lvlOf(p.xp);
  revView();
  $('streak').innerHTML = FLAME + (p.streak || 0);
  $('streak').title = "Jours d'affilée";
  $('xpc').innerHTML = GEM + gems();
  if (WAL.frz)
    $('streak').title =
      "Jours d'affilée, " + WAL.frz + ' gel' + (WAL.frz > 1 ? 's' : '') + ' de série en réserve';
  const r = Math.min(1, p.dxp / GOAL);
  $('ring').setAttribute('stroke-dashoffset', 195 * (1 - r));
  $('ringt').textContent = Math.round(r * 100) + '%';
  $('goalT').textContent =
    r >= 1
      ? 'Objectif du jour atteint !'
      : p.dxp
        ? 'Encore ' + (GOAL - p.dxp) + " XP aujourd'hui"
        : 'Objectif du jour : ' + GOAL + ' XP';
  $('goalS').textContent =
    r >= 1
      ? 'Ta série continue demain. Bravo.'
      : p.last === today()
        ? 'Série de ' +
          p.streak +
          ' jour' +
          (p.streak > 1 ? 's' : '') +
          ' en cours. Encore un morceau !'
        : p.streak
          ? "Joue aujourd'hui pour garder ta série de " +
            p.streak +
            ' jour' +
            (p.streak > 1 ? 's' : '') +
            '.'
          : 'Environ 2 morceaux bien joués suffisent.';
  const last = store.get('solo-last'),
    li = last ? ALL().findIndex(s => s.id === last.id) : -1;
  if (li >= 0) {
    show('cont');
    $('cont').dataset.s = li;
    $('contT').textContent = title(ALL()[li]);
    $('contS').textContent = INST[last.inst]?.n || '';
  } else hide('cont');
  let rec = SONGS.findIndex(s => s.l === 1 && !s.bonus && !s.mod && songStars(s) < 2);
  const row = (s, i) => {
    const st = songStars(s);
    return `<li class="l${s.imp ? 0 : s.l}"><button class="song" data-s="${i}"><span class="badge">${i + 1}</span><span><b>${title(s)}${i === rec ? '<span class="tagn">Suivant</span>' : ''}</b><span class="meta">${s.c} · ${LVN[s.imp ? 0 : s.l]}</span></span><span class="stars" aria-label="${Math.max(0, st)} étoiles sur 3">${[1, 2, 3].map(n => STAR(st >= n)).join('')}</span></button>${s.imp ? `<button class="del" data-del="${i - SONGS.length}" aria-label="Supprimer ${s.t}">×</button>` : ''}</li>`;
  };
  const group = (h, rows) => (rows ? `<li class="lvh">${h}</li>` + rows : '');
  $('pl').innerHTML =
    [1, 2, 3, 4]
      .map(v => {
        const r = SONGS.map((s, i) =>
          s.l === v && !s.bonus && !s.mod && !s.full && okSong(s) ? row(s, i) : ''
        ).join('');
        return r ? `<li class="lvh">${LVN[v]}</li>` + r : '';
      })
      .join('') +
    group(
      'Pièces complètes, deux mains',
      SONGS.map((s, i) => [s, i])
        .filter(([s]) => s.full && !s.bonus && okSong(s))
        .sort(([a], [b]) => a.l - b.l)
        .map(([s, i]) => row(s, i))
        .join('')
    ) +
    '<li class="lvh">Styles modernes</li>' +
    SONGS.map((s, i) => (s.mod && okSong(s) ? row(s, i) : '')).join('') +
    '<li class="lvh">Pièces bonus</li>' +
    SONGS.map((s, i) =>
      !s.bonus || !okSong(s)
        ? ''
        : owns('song:' + s.id)
          ? row(s, i)
          : `<li class="l${s.l} lockd"><button class="song" data-shop="1"><span class="badge">${LOCK}</span><span><b>${title(s)}</b><span class="meta">${s.c} · ${LVN[s.l]}</span></span><span class="price">${GEM}${s.price}</span></button></li>`
    ).join('');
  pathView();
  pathView('solf', 'solfpath');
  document
    .querySelectorAll('[data-tab]')
    .forEach(x => x.setAttribute('aria-selected', x.dataset.tab === tab));
  $('tabPath').hidden = tab !== 'path';
  $('tabSolf').hidden = tab !== 'solf';
  $('tabExo').hidden = tab !== 'exo';
  if (tab === 'exo') exoView();
  $('tabSongs').hidden = tab !== 'songs';
  $('tabTools').hidden = tab !== 'tools';
  if (tab === 'tools') {
    tunerView();
    metView();
  } else if (MIC.cb === tunerCb) {
    micStop();
    $('tstart').textContent = "Démarrer l'accordeur";
  }
  $('pl2').innerHTML = IMP.map((s, j) => row(s, SONGS.length + j)).join('');
}
function setup() {
  const s = ALL()[song];
  if (s.les || s.exo) {
    hands = s.hands;
    inst = s.inst;
    if (s.rl && setup.last !== s.id) {
      lvl = s.rl;
      setup.last = s.id;
    }
  } else if (s.rev) hands = s.hands || 'right';
  else hands = uHands;
  if (!(s.les && s.rl)) lvl = uLvl; // hors leçons conseillées, le niveau choisi reste le même partout
  $('tunask').hidden = isPiano() || inst === 'chant';
  $('voiceSec').hidden = inst !== 'chant';
  {
    const n = accEvents().length;
    $('accSec').hidden = !n;
    $('accT').textContent = isPiano()
      ? hands === 'left'
        ? 'Solo joue la main droite pendant que tu travailles la main gauche.'
        : 'Solo joue la main gauche pendant que tu joues la mélodie.'
      : inst === 'chant'
        ? "Solo joue l'accompagnement au piano pendant que tu chantes."
        : "Solo joue l'accompagnement au piano pendant que tu joues.";
  }
  {
    const pc = $('plancard');
    pc.hidden = !!(s.les || s.rev || s.exo);
    if (!pc.hidden) {
      const P = planFor(s),
        D = planDone(s);
      $('plant').textContent = D.length
        ? D.length + ' étapes réussies sur ' + P.st.length + ". Continue où tu t'es arrêté."
        : P.st.length + ' étapes : groupes de mesures, mains séparées, puis tout le morceau.';
    }
  }
  $('tunaskt').textContent =
    inst === 'saxo'
      ? "Un saxo s'accorde en avançant ou reculant le bec."
      : "Une corde fausse gêne le micro et l'oreille.";
  $('st').textContent = title(s);
  $('ss').textContent = s.les
    ? `${INST[s.inst].n} · Unité ${s.u + 1} · Leçon ${s.n}${s.inst === 'piano' ? ' · ' + HANDS[s.hands] : ''}`
    : s.exo
      ? `Exercice · ${s.c}${s.inst === 'piano' ? ' · ' + HANDS[s.hands] : ''}`
      : `${s.c} · ${INST[inst].n}${s.ts ? ' · mesure à ' + s.ts : ''}`;
  $('lesTip').hidden = !s.d;
  if (s.d)
    $('lesTip').innerHTML =
      `<b>Le conseil du prof</b><p>${s.d}</p>${s.rf || s.lf ? '<p class="small">Les chiffres sur les notes qui tombent indiquent le doigt à utiliser : 1 = pouce, 2 = index, 3 = majeur, 4 = annulaire, 5 = auriculaire.</p>' : ''}`;
  $('handsSec').hidden = !isPiano() || !!s.les || !!s.rev || !!s.exo;
  $('fname').textContent = isPiano()
    ? 'Notes qui tombent'
    : inst === 'chant'
      ? 'Courbe de voix'
      : 'Doigté';
  $('fdesc').textContent = isPiano()
    ? 'Comme Simply Piano, les notes descendent vers les touches.'
    : inst === 'chant'
      ? 'Ta voix dessine une ligne : pose-la sur les barres.'
      : 'Où poser les doigts, avec les notes qui défilent.';
  $('bdesc').textContent = isPiano()
    ? 'Partition et notes qui tombent.'
    : inst === 'chant'
      ? 'Partition et courbe de voix.'
      : 'Partition et doigté.';
  $('hands')
    .querySelectorAll('[data-h]')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.h === hands));
  $('disp')
    .querySelectorAll('[data-d]')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.d === disp));
  $('lvl')
    .querySelectorAll('[data-l]')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lvl));
  $('tempoRow').hidden = lvl !== 'pro';
  $('lvl')
    .querySelectorAll('[data-l]')
    .forEach(b => {
      const r = s.les && s.rl === b.dataset.l;
      b.querySelector('small').dataset.base =
        b.querySelector('small').dataset.base || b.querySelector('small').textContent;
      b.querySelector('small').textContent =
        (r ? 'Conseillé par ton prof. ' : '') + b.querySelector('small').dataset.base;
    });
  $('bpm').value = bpm;
  $('bpmv').textContent = bpm + ' bpm';
  setsView();
  document.body.dataset.inst = inst;
}
/* ---------- parcours ---------- */
function lesStars(l) {
  const b = store.get('solo-best') || {};
  let m = -1;
  for (const k in b) if (k.startsWith(l.inst + '-' + l.id + '-')) m = Math.max(m, b[k]);
  return m < 0 ? -1 : starsOf(m);
}
const unlocked = (L, i) => set.test || i === 0 || lesStars(L[i - 1]) >= 2;
function pathView(key = inst, el = 'path') {
  const C = COURSE[key],
    L = C.l,
    sf = key === 'solf';
  let cur = L.findIndex((l, i) => unlocked(L, i) && lesStars(l) < 2);
  if (cur < 0) cur = L.length - 1;
  const done = L.filter(l => lesStars(l) >= 2).length;
  let h = `<div class="pathtop"><b>${sf ? 'Solfège' : INST[inst].n} : ${done} leçon${done > 1 ? 's' : ''} validée${done > 1 ? 's' : ''} sur ${L.length}</b><span class="small">${set.test ? 'Mode test : toutes les unités sont ouvertes.' : 'Valide une leçon avec 2 étoiles pour débloquer la suivante.'}</span></div>`;
  C.u.forEach((u, ui) => {
    const ls = L.filter(l => l.u === ui),
      dn = ls.filter(l => lesStars(l) >= 2).length;
    const far = !set.test && ui > L[cur].u + 1;
    h += `<div class="unit${far ? ' far' : ''}" style="--uc:var(--spot);--uc2:var(--spot2)"><div class="uh"><span class="uk">Unité ${ui + 1} · ${dn}/${ls.length} leçons${far ? ' · verrouillée' : ''}</span><b>${u.t}</b><span>${u.d}</span><div class="up"><i style="width:${(dn / ls.length) * 100}%"></i></div></div>`;
    if (far) return;
    h += '<div class="nodes">';
    ls.forEach((l, j) => {
      const i = l.n - 1,
        open = unlocked(L, i),
        st = lesStars(l),
        off = [0, 1, 2, 1, 0, -1, -2, -1][j % 8] * 36,
        c = i === cur;
      h += `<div class="node" style="transform:translateX(${off}px)">${c ? '<span class="here">' + (st < 0 ? 'Commencer' : 'À valider') + '</span>' : ''}<button class="nb${open ? '' : ' lock'}${c ? ' cur' : ''}" ${open ? `data-s="${lesIdx(l.g)}"` : 'disabled'} aria-label="Leçon ${l.n} : ${l.t}${open ? '' : ', verrouillée'}">${!open ? LOCK : st >= 3 ? CROWN : l.th ? BOOK : EARS[l.gen] ? EAR : l.gen ? EYE : l.ref ? NOTE : l.n}</button><span class="nl">${l.t}</span>${open ? `<span class="stars sm">${[1, 2, 3].map(n => STAR(st >= n)).join('')}</span>` : ''}</div>`;
    });
    h += '</div></div>';
  });
  $(el).innerHTML = h;
}

/* ---------- exercices ---------- */
const EXLV = ['', 'Débutant', 'Intermédiaire', 'Avancé'];
function exoView() {
  const L = EXO.filter(x => x.inst === inst),
    nx = L.find(x => songStars(x) < 2),
    done = L.filter(x => songStars(x) >= 2).length;
  let h = `<div class="pathtop"><b>Exercices de ${INST[inst].n.toLowerCase()} : ${done} réussi${done > 1 ? 's' : ''} sur ${L.length}</b><span class="small">Quelques minutes chaque jour avant tes morceaux. Un exercice est réussi avec 2 étoiles : refais-le ensuite au niveau Pro, en montant le tempo.</span></div>`;
  EXCAT[inst].forEach((c, ci) => {
    const xs = L.filter(x => x.cat === ci),
      ok = xs.filter(x => songStars(x) >= 2).length;
    h += `<h3 class="exh">${c.t}<small>${ok}/${xs.length}</small></h3><p class="small exd">${c.d}</p><ul class="pl">`;
    h += xs
      .map((x, k) => {
        const st = songStars(x);
        return `<li class="l${x.l + 1}"><button class="song" data-s="${exoIdx(x.g)}"><span class="badge">${k + 1}</span><span><b>${x.t}${x === nx ? '<span class="tagn">Suivant</span>' : ''}</b><span class="meta">${inst === 'piano' ? HANDS[x.hands] + ' · ' : ''}${EXLV[x.l]}</span></span><span class="stars" aria-label="${Math.max(0, st)} étoiles sur 3">${[1, 2, 3].map(n => STAR(st >= n)).join('')}</span></button></li>`;
      })
      .join('');
    h += '</ul>';
  });
  $('exolist').innerHTML = h;
}
