/* Solo — Progression et suivi : XP, série, étoiles, notes faibles, révisions, badges,
   apprentissage pas à pas */

const sumO = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

/* ---------- XP, objectif du jour, série de jours, étoiles ---------- */
function prog() {
  const p = store.get('solo-prog') || { xp: 0, day: '', dxp: 0, streak: 0, last: '' };
  if (p.day !== today()) {
    p.day = today();
    p.dxp = 0;
  }
  return p;
}
function addXP(n) {
  const p = prog();
  p.xp += n;
  p.dxp += n;
  store.set('solo-prog', p);
  const S = stats();
  S.hist[today()] = (S.hist[today()] || 0) + n;
  const ks = Object.keys(S.hist).sort();
  while (ks.length > 40) delete S.hist[ks.shift()];
  store.set('solo-stats', S);
}
function markDay() {
  const p = prog(),
    t = today();
  if (p.last !== t) {
    const gap = p.last ? dayN(t) - dayN(p.last) : 99;
    if (gap === 1) p.streak++;
    else if (gap > 1 && p.streak && gap - 1 <= WAL.frz) {
      WAL.frz -= gap - 1;
      walSave();
      p.streak++;
      setTimeout(
        () =>
          toast(
            (gap - 1 > 1 ? gap - 1 + ' gels' : 'Un gel') +
              ' de série utilisé' +
              (gap - 1 > 1 ? 's' : '') +
              ' : ta série continue !'
          ),
        1800
      );
    } else p.streak = 1;
    p.last = t;
    store.set('solo-prog', p);
  }
  return p.streak;
}
const starsOf = a => (a >= 95 ? 3 : a >= 80 ? 2 : a >= 60 ? 1 : 0);
function songStars(s) {
  const b = store.get('solo-best') || {};
  let m = -1;
  for (const k in b) if (k.startsWith(inst + '-' + s.id + '-')) m = Math.max(m, b[k]);
  return m < 0 ? -1 : starsOf(m);
}

/* ---------- suivi : notes faibles, statistiques, badges ---------- */
function stats() {
  return Object.assign(
    { time: {}, notes: {}, sess: 0, smax: 0, solf: 0, tuner: 0, pro3: 0, two: 0, hist: {} },
    store.get('solo-stats') || {}
  );
}
function trackNote(m, ok) {
  const w = store.get('solo-weak') || {},
    k = inst + ':' + m,
    o = w[k] || { e: 0, o: 0 };
  if (ok) o.o++;
  else o.e++;
  w[k] = o;
  store.set('solo-weak', w);
}
function weakNotes(n = 4) {
  const w = store.get('solo-weak') || {};
  return Object.entries(w)
    .filter(([k, o]) => k.startsWith(inst + ':') && o.e > 0)
    .map(([k, o]) => ({ m: +k.split(':')[1], sc: o.e * 2 - o.o * 0.4 }))
    .filter(x => x.sc > 0.5)
    .sort((a, b) => b.sc - a.sc)
    .slice(0, n);
}
function seen(it, st) {
  const S = store.get('solo-seen') || {},
    k = (it.les ? it.inst : inst) + '-' + it.id;
  S[k] = { d: today(), st: Math.max(st, (S[k] || {}).st ?? -1) };
  store.set('solo-seen', S);
}
const dayN = d => Math.round(new Date(d + 'T12:00:00').getTime() / 864e5);
function dueList() {
  const S = store.get('solo-seen') || {},
    T = dayN(today()),
    IV = [1, 1, 3, 7],
    out = [];
  for (const k in S) {
    const [ik, ...rest] = k.split('-'),
      id = rest.join('-');
    if (ik !== inst && ik !== 'solf') continue;
    const it = ALL().find(x => x.id === id && (x.les ? x.inst === ik : true));
    if (!it) continue;
    const due = T - dayN(S[k].d) >= IV[Math.max(0, S[k].st)];
    if (due) out.push({ it, st: S[k].st, ago: T - dayN(S[k].d) });
  }
  return out.sort((a, b) => a.st - b.st || b.ago - a.ago).slice(0, 4);
}
function totalStars() {
  const b = store.get('solo-best') || {},
    g = {};
  for (const k in b) {
    const p = k.split('-'),
      gk = p[0] + '-' + p[1];
    g[gk] = Math.max(g[gk] ?? -1, b[k]);
  }
  return Object.values(g).reduce((a, v) => a + Math.max(0, starsOf(v)), 0);
}
const lvlOf = xp => {
  let L = 1;
  while (xp >= 50 * L * (L + 1)) L++;
  return L;
};
const BI = (c, p) =>
  `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="${c}"/><path d="${p}" fill="#fff"/></svg>`;
const BADGES = [
  [
    'first',
    'Premier pas',
    'Termine un morceau ou une leçon',
    S => S.sess >= 1,
    BI('#19c37d', 'M17 27l-7-7 3-3 4 4 10-10 3 3z'),
  ],
  [
    's3',
    'En rythme',
    "3 jours d'affilée",
    S => S.smax >= 3,
    BI('#ff5a36', 'M20 8c2 5 7 7 7 13a7 7 0 01-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-7 2-10z'),
  ],
  [
    's7',
    'Assidu',
    "7 jours d'affilée",
    S => S.smax >= 7,
    BI('#d9401c', 'M20 8c2 5 7 7 7 13a7 7 0 01-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-7 2-10z'),
  ],
  [
    'n100',
    '100 notes',
    '100 notes justes',
    S => sumO(S.notes) >= 100,
    BI('#2f6bff', 'M16 27V12l12-3v14M16 27a3 3 0 11-3-3M28 23a3 3 0 11-3-3'),
  ],
  [
    'n1000',
    'Virtuose',
    '1000 notes justes',
    S => sumO(S.notes) >= 1000,
    BI('#8a4dff', 'M16 27V12l12-3v14M16 27a3 3 0 11-3-3M28 23a3 3 0 11-3-3'),
  ],
  [
    'st10',
    'Collection',
    '10 étoiles',
    () => totalStars() >= 10,
    BI('#ffb000', 'M20 8l3.5 7.5 8 1-6 5.5 1.7 8L20 26l-7.2 4 1.7-8-6-5.5 8-1z'),
  ],
  [
    'st50',
    'Constellation',
    '50 étoiles',
    () => totalStars() >= 50,
    BI('#c98a00', 'M20 8l3.5 7.5 8 1-6 5.5 1.7 8L20 26l-7.2 4 1.7-8-6-5.5 8-1z'),
  ],
  [
    'ear',
    "Oreille d'or",
    '5 exercices de solfège validés',
    () => COURSE.solf.l.filter(l => lesStars(l) >= 2).length >= 5,
    BI('#00b3c7', 'M14 18a6 6 0 0112 0c0 4-4 5-4 8a3 3 0 01-6 1'),
  ],
  [
    'tune',
    'Bien accordé',
    'Accorde ton instrument',
    S => S.tuner,
    BI('#19c37d', 'M10 26a10 10 0 0120 0M20 26l5-9'),
  ],
  [
    'pro',
    'Pro',
    '3 étoiles en niveau Pro',
    S => S.pro3,
    BI('#ff3d8b', 'M12 14l4 4 4-8 4 8 4-4-2 12H14z'),
  ],
  [
    'two',
    'Deux mains',
    'Un morceau de piano à 2 mains, 2 étoiles',
    S => S.two,
    BI('#2f6bff', 'M10 12h20v14H10zM14 12v8M18 12v8M22 12v8M26 12v8'),
  ],
  [
    'all4',
    'Multi-instrumentiste',
    'Joue des 4 instruments',
    S => Object.keys(S.time).length >= 4,
    BI('#ff7a1a', 'M12 20a8 8 0 1016 0 8 8 0 00-16 0M20 12v16M12 20h16'),
  ],
  [
    'hour',
    'Une heure de musique',
    '60 minutes de pratique',
    S => sumO(S.time) >= 3600,
    BI('#6a2fe0', 'M20 10a10 10 0 100 20 10 10 0 000-20m-1 4h2v6l4 3-1 2-5-4z'),
  ],
  [
    'xp1000',
    'Mille XP',
    'Gagne 1000 XP',
    () => prog().xp >= 1000,
    BI('#ff5a36', 'M14 10h12l5 8-11 13-11-13z'),
  ],
  [
    'day1',
    'Bonne séance',
    'Termine une séance du jour',
    S => (S.days || 0) >= 1,
    BI('#ff3d8b', 'M12 11h16v18H12zM12 16h16M16 9v4M24 9v4M15 22l3 3 6-6'),
  ],
  [
    'day10',
    'Discipline',
    '10 séances du jour terminées',
    S => (S.days || 0) >= 10,
    BI('#c4155f', 'M12 11h16v18H12zM12 16h16M16 9v4M24 9v4M15 22l3 3 6-6'),
  ],
  [
    'buy',
    'Collectionneur',
    'Dépense tes premiers diamants',
    S => S.buy,
    BI('#2f6bff', 'M20 9l9 9-9 13-9-13z'),
  ],
  [
    'voice',
    'Première chanson',
    'Chante un morceau avec 2 étoiles',
    S => S.voice,
    BI('#ff3d8b', 'M17 9h6v12h-6zM13 18a7 7 0 0014 0M20 25v5'),
  ],
];
let toastT = 0;
function toast(t) {
  const e = $('toast');
  e.textContent = t.replace(/ ([!?:;])/g, ' $1'); // espace insécable : « ! » jamais seul en début de ligne
  e.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (e.hidden = true), 2600);
}
function checkBadges() {
  const S = stats(),
    got = store.get('solo-badges') || [],
    nw = BADGES.filter(b => !got.includes(b[0]) && b[3](S));
  if (nw.length) {
    store.set('solo-badges', got.concat(nw.map(b => b[0])));
    toast('Badge débloqué : ' + nw.map(b => b[1]).join(', ') + ' !');
  }
}
function logSession(sec, notes) {
  const S = stats();
  S.time[inst] = (S.time[inst] || 0) + sec;
  S.notes[inst] = (S.notes[inst] || 0) + notes;
  S.sess++;
  S.smax = Math.max(S.smax, prog().streak || 0);
  store.set('solo-stats', S);
}
function profView() {
  const S = stats(),
    p = prog(),
    L = lvlOf(p.xp),
    lo = 50 * (L - 1) * L,
    hi = 50 * L * (L + 1),
    got = store.get('solo-badges') || [];
  const days = [...Array(7)].map((_, k) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + k);
      const key =
        d.getFullYear() +
        '-' +
        String(d.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(d.getDate()).padStart(2, '0');
      return { k: key, l: 'DLMMJVS'[d.getDay()], v: S.hist[key] || 0, t: k === 6 };
    }),
    mx = Math.max(50, ...days.map(d => d.v));
  const tm = sumO(S.time),
    fmt = x =>
      x >= 3600
        ? Math.floor(x / 3600) + ' h ' + String(Math.floor((x % 3600) / 60)).padStart(2, '0')
        : Math.floor(x / 60) + ' min';
  const ins =
    Object.keys(INST)
      .map(k => {
        const C = COURSE[k].l,
          ok = C.filter(l => lesStars(l) >= 2).length;
        return `<div><span>${INST[k].n}</span><span class="b"><i style="width:${(ok / C.length) * 100}%"></i></span><small>${ok}/${C.length}</small></div>`;
      })
      .join('') +
    (() => {
      const C = COURSE.solf.l,
        ok = C.filter(l => lesStars(l) >= 2).length;
      return `<div><span>Solfège</span><span class="b"><i style="width:${(ok / C.length) * 100}%"></i></span><small>${ok}/${C.length}</small></div>`;
    })();
  $('profc').innerHTML =
    `<div class="pf-top"><div class="pf-lv">${L}</div><div><h2>Niveau ${L}</h2><span class="small">${p.xp - lo} / ${hi - lo} XP vers le niveau ${L + 1}</span><div class="pf-bar"><i style="width:${((p.xp - lo) / (hi - lo)) * 100}%"></i></div></div></div>
 <div class="pf-grid"><div><b>${p.xp}</b><small>XP au total</small></div><div><b>${p.streak || 0} j</b><small>série (record ${Math.max(S.smax, p.streak || 0)})</small></div><div><b>${fmt(tm)}</b><small>de pratique</small></div><div><b>${sumO(S.notes)}</b><small>notes justes</small></div><div><b>${totalStars()}</b><small>étoiles</small></div><div><b>${got.length}/${BADGES.length}</b><small>badges</small></div></div>
 <h3>Ces 7 derniers jours (XP)</h3><div class="pf-week">${days.map(d => `<div class="${d.t ? 'td' : ''}"><span>${d.v || ''}</span><i style="height:${(d.v / mx) * 80}%"></i>${d.l}</div>`).join('')}</div>
 <h3>Leçons validées</h3><div class="pf-ins">${ins}</div>
 <h3>Badges</h3><div class="pf-badges">${BADGES.map(b => `<div class="${got.includes(b[0]) ? 'on' : ''}"><span class="ico">${b[4]}</span><b>${b[1]}</b>${b[2]}</div>`).join('')}</div>
 <div class="rbtns"><button class="btn primary" id="profx">Fermer</button></div>`;
}

/* ---------- révision ---------- */
function revView() {
  const W = weakNotes(),
    D = dueList();
  if (!W.length && !D.length) {
    hide('revc');
    return;
  }
  show('revc');
  $('revc').innerHTML =
    `<h3>Révision du jour</h3>${W.length ? `<span class="small">Tes notes difficiles ${{ piano: 'au piano', guitare: 'à la guitare', violon: 'au violon', saxo: 'au saxo', chant: 'au chant' }[inst]} :</span><div class="wn">${W.map(x => `<span>${label(x.m)}</span>`).join('')}</div><button class="btn blue" data-rev="1">S'entraîner sur ces notes</button>` : ''}
 ${D.length ? `<span class="small">À revoir pour ne pas oublier :</span><div class="due">${D.map(d => `<button data-s="${ALL().indexOf(d.it)}">${d.it.t}<small>${d.st >= 0 ? '★'.repeat(d.st) + '☆'.repeat(3 - d.st) : 'à refaire'}</small></button>`).join('')}</div>` : ''}`;
}
function revItem() {
  const W = weakNotes();
  if (!W.length) return null;
  const seq = [];
  W.forEach(x => {
    const m = x.m;
    seq.push(m, m + 2, m, m - 2, m, m + (Math.random() < 0.5 ? 4 : -3), m);
  });
  return {
    id: 'rev',
    t: 'Révision : tes notes difficiles',
    c: 'Révision personnalisée',
    l: 1,
    rev: 1,
    fix: 1,
    hands: 'right',
    s: seq.map(mn).join(' ') + ' ' + mn(W[0].m) + ':2',
    lh: 'R:' + (seq.length + 2),
  };
}

/* ---------- apprendre un morceau pas à pas (méthode du conservatoire) ---------- */
let SEG = { on: false };
const planKey = s => inst + '-' + s.id;
const hasLH = s => !!s.lh || !!(s.ev && s.ev.some(e => e.h === 'L'));
function planFor(s) {
  const tt = total,
    hs = hands;
  hands = isPiano() && hasLH(s) ? 'both' : 'right';
  const full = build();
  hands = hs;
  const T = total;
  total = tt;
  let secs = [],
    lab = [];
  const BL =
    s.bars ||
    (s.m
      ? Array.from(
          { length: Math.max(0, Math.ceil((T - (s.pk || 0)) / s.m - 1e-6)) },
          (_, i) => (s.pk || 0) + i * s.m
        )
      : null);
  if (BL && BL.length >= 4) {
    const k = BL.length <= 24 ? 4 : 8;
    for (let i = 0; i < BL.length; i += k) {
      secs.push([i === 0 ? 0 : BL[i], i + k < BL.length ? BL[i + k] : T]);
      lab.push('Mesures ' + (i + 1) + ' à ' + Math.min(BL.length, i + k));
    }
    const r = BL.length % k;
    if (secs.length > 1 && r && r < k / 2) {
      secs.pop();
      lab.pop();
      secs[secs.length - 1][1] = T;
      lab[lab.length - 1] = lab[lab.length - 1].replace(/\d+$/, BL.length);
    }
  } else {
    const L = T <= 40 ? 8 : T <= 110 ? 16 : 24;
    for (let t = 0; t < T - 1e-6; t += L) secs.push([t, Math.min(T, t + L)]);
    if (secs.length > 1 && secs[secs.length - 1][1] - secs[secs.length - 1][0] < L / 2) {
      const z = secs.pop();
      secs[secs.length - 1][1] = z[1];
    }
    lab = secs.map((_, i) => 'Section ' + (i + 1));
  }
  const two = isPiano() && hasLH(s),
    st = [],
    prev = {};
  secs.forEach(([a, b], i) => {
    const g = lab[i];
    prev[g] =
      full
        .filter(x => x.t >= a - 1e-6 && x.t < b - 1e-6)
        .slice(0, 5)
        .map(x => stepTxt(x.n))
        .join(' · ') + '…';
    if (two) {
      st.push({
        k: 's' + i + 'R',
        g,
        t: 'Main droite seule',
        h: 'right',
        lv: 'easy',
        a,
        b,
        tip: 'Main droite seule, lentement. Lis chaque note avant de la jouer et respecte les doigtés.',
      });
      st.push({
        k: 's' + i + 'L',
        g,
        t: 'Main gauche seule',
        h: 'left',
        lv: 'easy',
        a,
        b,
        tip: "Main gauche seule : c'est elle qu'on néglige le plus souvent. Elle doit devenir automatique.",
      });
      st.push({
        k: 's' + i + 'B',
        g,
        t: 'Mains ensemble',
        h: 'both',
        lv: 'easy',
        a,
        b,
        tip: 'Assemble les deux mains, sans te presser. Si ça bloque, refais la main qui hésite.',
      });
    } else {
      st.push({
        k: 's' + i + 'E',
        g,
        t: 'Découvrir le passage',
        h: 'right',
        lv: 'easy',
        a,
        b,
        tip: 'Joue le passage avec les noms des notes et les repères.',
      });
      st.push({
        k: 's' + i + 'M',
        g,
        t: 'Sans les noms des notes',
        h: 'right',
        lv: 'mid',
        a,
        b,
        tip: 'Le même passage, en lisant toi-même. Mémorise-le.',
      });
    }
    if (i > 0)
      st.push({
        k: 'c' + i,
        g,
        t: 'Enchaîner les sections 1 à ' + (i + 1),
        h: two ? 'both' : 'right',
        lv: 'mid',
        a: 0,
        b,
        tip: "Enchaîne ce que tu as appris sans t'arrêter entre les sections : c'est là qu'on fait vraiment un morceau.",
      });
  });
  const g = 'Le morceau entier';
  st.push({
    k: 'all',
    g,
    t: 'Tout le morceau, sans aide',
    h: two ? 'both' : 'right',
    lv: 'mid',
    a: 0,
    b: T,
    tip: 'Tout le morceau en lisant la partition, sans les noms des notes.',
  });
  [60, 80, 100].forEach(v =>
    st.push({
      k: 'p' + v,
      g,
      t: 'En rythme à ' + v + ' bpm',
      h: two ? 'both' : 'right',
      lv: 'pro',
      bpm: v,
      a: 0,
      b: T,
      tip: 'Au métronome à ' + v + ". On ne monte le tempo qu'après avoir obtenu 2 étoiles.",
    })
  );
  prev[g] = 'Assembler, puis gagner en vitesse.';
  return { st, prev };
}
function planDone(s) {
  return (store.get('solo-plan') || {})[planKey(s)] || [];
}
function planView() {
  const s = ALL()[song],
    P = planFor(s),
    D = planDone(s),
    nx = (P.st.find(x => !D.includes(x.k)) || {}).k;
  let h = `<h2 id="planT">Apprendre pas à pas</h2><b>${title(s)}</b>
 <p class="small">La méthode des conservatoires : on découpe le morceau en sections, on travaille chaque main séparément, on assemble, on enchaîne les sections, et on accélère seulement à la fin.</p>
 <div class="pf-bar"><i style="width:${(D.length / P.st.length) * 100}%"></i></div><span class="small">${D.length} étapes réussies sur ${P.st.length}</span>`;
  let g0 = '';
  P.st.forEach(x => {
    if (x.g !== g0) {
      g0 = x.g;
      h += `<h3>${x.g}</h3><span class="secp">${P.prev[x.g] || ''}</span>`;
    }
    const ok = D.includes(x.k),
      n = x.k === nx;
    h += `<button class="stg${ok ? ' ok' : ''}${n ? ' nx' : ''}" data-stage="${x.k}"><span class="ck">${ok ? '✓' : n ? '<svg width="12" height="12" viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z" fill="#fff"/></svg>' : ''}</span><span><b>${x.t}</b><small>${LVL[x.lv]}${x.bpm ? '' : ''} · ${x.tip}</small></span></button>`;
  });
  h += '<div class="rbtns"><button class="btn" id="planx">Fermer</button></div>';
  $('planc').innerHTML = h;
  show('planov');
  const e = $('planc').querySelector('.nx');
  if (e) setTimeout(() => e.scrollIntoView({ block: 'center' }), 50);
}
function stageStart(k) {
  const s = ALL()[song],
    P = planFor(s),
    x = P.st.find(y => y.k === k);
  if (!x) return;
  SEG = { on: true, k, a: x.a, b: x.b, tip: x.tip, lab: x.g + ' · ' + x.t };
  if (isPiano()) hands = x.h;
  lvl = x.lv;
  if (x.bpm) bpm = x.bpm;
  go('play');
  load();
  msg(x.tip);
  toast(SEG.lab);
}
