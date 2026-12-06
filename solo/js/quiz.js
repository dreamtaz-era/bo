/* Solo — Quiz : théorie et solfège */
const rnd = a => a[Math.floor(Math.random() * a.length)],
  ri = (a, z) => a + Math.floor(Math.random() * (z - a + 1));
const shuf = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function opts(c, pool, n = 4) {
  const o = new Set([c]);
  for (const x of shuf(pool)) if (o.size < n && x !== c) o.add(x);
  return shuf([...o]);
}
const fmtB = x => String(x).replace('.', ',');
function staffSvg(list, clef = 'G') {
  const W = 320,
    H = 150,
    B = 88,
    Y = d => B - (d - (clef === 'F' ? 18 : 30)) * 5,
    mid = clef === 'F' ? 22 : 34,
    lo = clef === 'F' ? 16 : 28,
    hi = clef === 'F' ? 28 : 40;
  let g = '';
  for (let i = 0; i < 5; i++)
    g += `<line x1="6" x2="${W - 6}" y1="${B - i * 10}" y2="${B - i * 10}" stroke="currentColor" opacity=".55"/>`;
  g +=
    clef === 'F'
      ? `<text x="10" y="${B - 16}" font-size="40" font-family="'Noto Music',serif" fill="currentColor">𝄢</text>`
      : `<text x="8" y="${B + 2}" font-size="60" font-family="'Noto Music',serif" fill="currentColor">𝄞</text>`;
  const sp = Math.min(48, (W - 96) / Math.max(1, list.length));
  list.forEach((e, i) => {
    const x = 90 + i * sp + sp / 2;
    e.ms.forEach(m => {
      const d = dia(m),
        y = Y(d);
      for (let L = lo; L >= d; L -= 2)
        g += `<line x1="${x - 12}" x2="${x + 12}" y1="${Y(L)}" y2="${Y(L)}" stroke="currentColor"/>`;
      for (let L = hi; L <= d; L += 2)
        g += `<line x1="${x - 12}" x2="${x + 12}" y1="${Y(L)}" y2="${Y(L)}" stroke="currentColor"/>`;
      g += `<ellipse cx="${x}" cy="${y}" rx="7" ry="5.2" transform="rotate(-20 ${x} ${y})" fill="${e.d >= 2 ? 'var(--card)' : 'currentColor'}" stroke="currentColor" stroke-width="2.2"/>`;
      if (SH[pc(m)])
        g += `<text x="${x - 24}" y="${y + 5}" font-size="16" fill="currentColor">♯</text>`;
      if (e.d === 1.5 || e.d === 3)
        g += `<circle cx="${x + 12}" cy="${y - 2}" r="2" fill="currentColor"/>`;
    });
    if (e.d < 4 && e.ms.length) {
      const ds = e.ms.map(dia),
        top = Math.max(...ds),
        bot = Math.min(...ds),
        up = (top + bot) / 2 < mid,
        sx = up ? x + 6.5 : x - 6.5,
        y1 = up ? Y(bot) : Y(top),
        y2 = up ? Y(top) - 32 : Y(bot) + 32;
      g += `<line x1="${sx}" x2="${sx}" y1="${y1}" y2="${y2}" stroke="currentColor" stroke-width="1.8"/>`;
      if (e.d === 0.5)
        g += `<path d="M${sx} ${y2} q10 ${up ? 8 : -8} 7 ${up ? 20 : -20}" fill="none" stroke="currentColor" stroke-width="2"/>`;
    }
  });
  return `<svg class="st" viewBox="0 0 ${W} ${H}" role="img" aria-label="Portée">${g}</svg>`;
}
const toList = s => parse(s).map(n => ({ ms: n.ms, d: n.d }));
const SYM = [
  ['Ronde', 4, '4 temps'],
  ['Blanche', 2, '2 temps'],
  ['Noire', 1, '1 temps'],
  ['Croche', 0.5, '½ temps'],
  ['Blanche pointée', 3, '3 temps'],
];
const GEN = {
  read: it => {
    const m = toM(rnd(it.notes));
    return {
      p: 'Quelle est cette note ?',
      vis: staffSvg([{ ms: [m], d: 2 }], it.clef || 'G'),
      a: nm(m),
      o: opts(
        nm(m),
        it.acc
          ? [1, 3, 6, 8, 10, 0, 5].map(i => NAMES[i])
          : [0, 2, 4, 5, 7, 9, 11].map(i => NAMES[i])
      ),
    };
  },
  meter: () => {
    const n = rnd([2, 3, 4]),
      au = [];
    for (let b = 0; b < 3; b++)
      for (let k = 0; k < n; k++) au.push({ m: k ? 79 : 84, t: (b * n + k) * 0.5, d: 0.18 });
    return {
      p: 'Combien de temps par mesure ?',
      au,
      a: n + ' temps',
      o: ['2 temps', '3 temps', '4 temps'],
      one: 1,
    };
  },
  sym: () => {
    const s = rnd(SYM),
      n = Math.random() < 0.5;
    return {
      p: n ? "Comment s'appelle cette figure ?" : 'Combien de temps dure cette note ?',
      vis: staffSvg([{ ms: [71], d: s[1] }]),
      a: n ? s[0] : s[2],
      o: n
        ? opts(
            s[0],
            SYM.map(x => x[0])
          )
        : opts(
            s[2],
            SYM.map(x => x[2])
          ),
    };
  },
  beats: () => {
    const k = ri(2, 4),
      ds = Array.from({ length: k }, () => rnd([1, 1, 2, 2, 4, 0.5, 3])),
      tot = ds.reduce((a, b) => a + b, 0),
      ms = [67, 69, 71, 72, 74];
    return {
      p: 'Combien de temps au total ?',
      vis: staffSvg(ds.map(d => ({ ms: [rnd(ms)], d }))),
      a: fmtB(tot) + ' temps',
      o: opts(
        fmtB(tot) + ' temps',
        [tot - 2, tot - 1, tot - 0.5, tot + 0.5, tot + 1, tot + 2]
          .filter(x => x > 0)
          .map(x => fmtB(x) + ' temps')
      ),
    };
  },
  hl: () => {
    const a = ri(55, 72),
      d = rnd([2, 3, 4, 5, 7, 12]) * (Math.random() < 0.5 ? -1 : 1);
    return {
      p: 'La 2e note est-elle plus aiguë ou plus grave ?',
      au: [
        { m: a, t: 0, d: 0.8 },
        { m: a + d, t: 1, d: 0.8 },
      ],
      a: d > 0 ? 'Plus aiguë' : 'Plus grave',
      o: ['Plus grave', 'Plus aiguë'],
      one: 1,
    };
  },
  same: () => {
    const a = ri(57, 72),
      s = Math.random() < 0.45,
      b = s ? a : a + rnd([-2, -1, 1, 2]);
    return {
      p: 'Ces deux notes sont-elles pareilles ?',
      au: [
        { m: a, t: 0, d: 0.8 },
        { m: b, t: 1, d: 0.8 },
      ],
      a: s ? 'Pareil' : 'Différent',
      o: ['Pareil', 'Différent'],
      one: 1,
    };
  },
  contour: () => {
    const P = [
        ['Ça monte', 1, 1],
        ['Ça descend', -1, -1],
        ['Monte puis descend', 1, -1],
        ['Descend puis monte', -1, 1],
      ],
      c = rnd(P),
      a = ri(60, 67),
      b = a + c[1] * ri(2, 5),
      z = b + c[2] * ri(2, 5);
    return {
      p: 'Quel est le dessin de la mélodie ?',
      au: [
        { m: a, t: 0, d: 0.55 },
        { m: b, t: 0.65, d: 0.55 },
        { m: z, t: 1.3, d: 0.8 },
      ],
      a: c[0],
      o: P.map(x => x[0]),
      one: 1,
    };
  },
  noteid: it => {
    const t = toM(rnd(it.set));
    return {
      p: 'Voici le Do, puis une note mystère. Laquelle ?',
      au: [
        { m: 60, t: 0, d: 0.8 },
        { m: t, t: 1.2, d: 1 },
      ],
      a: nm(t),
      o: it.set.map(x => nm(toM(x))),
    };
  },
  interval: it => {
    const s = rnd(it.iv),
      a = ri(55, 65),
      L = IV.filter(x => it.iv.includes(x[0]));
    return {
      p: 'Quel est cet intervalle ?',
      au: [
        { m: a, t: 0, d: 0.8 },
        { m: a + s, t: 1, d: 0.9 },
      ],
      a: L.find(x => x[0] === s)[1],
      o: L.map(x => x[1]),
    };
  },
  chordq: () => {
    const r = ri(55, 64),
      mi = Math.random() < 0.5,
      t = r + (mi ? 3 : 4);
    return {
      p: 'Cet accord est-il majeur ou mineur ?',
      au: [
        { m: r, t: 0, d: 0.45 },
        { m: t, t: 0.45, d: 0.45 },
        { m: r + 7, t: 0.9, d: 0.45 },
        { m: r, t: 1.6, d: 1.4 },
        { m: t, t: 1.6, d: 1.4 },
        { m: r + 7, t: 1.6, d: 1.4 },
      ],
      a: mi ? 'Mineur (triste)' : 'Majeur (joyeux)',
      o: ['Majeur (joyeux)', 'Mineur (triste)'],
      one: 1,
    };
  },
  count: () => {
    const r = ri(52, 62),
      k = ri(1, 3),
      ns = shuf([r, r + 4, r + 7, r + 12]).slice(0, k);
    return {
      p: 'Combien de notes jouées ensemble ?',
      au: ns.map(m => ({ m, t: 0, d: 1.5 })),
      a: k + (k > 1 ? ' notes' : ' note'),
      o: ['1 note', '2 notes', '3 notes'],
      one: 1,
    };
  },
  rhythmear: it => {
    const pats = it.cells,
      c = rnd(pats),
      key = p => p.join(','),
      o = new Set([key(c)]);
    for (const p of shuf(pats)) if (o.size < 3) o.add(key(p));
    const ov = {};
    [...o].forEach(
      k =>
        (ov[k] = staffSvg(
          k
            .split(',')
            .map(Number)
            .map(d => ({ ms: [71], d }))
        ))
    );
    let t = 0;
    const au = c.map(d => {
      const n = { m: 72, t, d: d * 0.55 * 0.85 };
      t += d * 0.55;
      return n;
    });
    return { p: 'Quel rythme entends-tu ?', au, a: key(c), o: shuf([...o]), ov, one: 1 };
  },
  scaleq: () => {
    const r = ri(57, 64),
      mi = Math.random() < 0.5,
      st = mi ? [2, 1, 2, 2, 1, 2, 2] : [2, 2, 1, 2, 2, 2, 1];
    let m = r;
    const ns = [r];
    st.forEach(x => {
      m += x;
      ns.push(m);
    });
    return {
      p: 'Cette gamme est-elle majeure ou mineure ?',
      au: ns.map((n, j) => ({ m: n, t: j * 0.38, d: 0.34 })),
      a: mi ? 'Mineure (sombre)' : 'Majeure (lumineuse)',
      o: ['Majeure (lumineuse)', 'Mineure (sombre)'],
      one: 1,
    };
  },
  speed: () => {
    const base = [60, 64, 67, 64, 60],
      a = rnd([0.35, 0.5, 0.65]),
      f = Math.random() < 0.5,
      b = f ? a * 0.6 : a * 1.6;
    const au = [];
    let t = 0;
    base.forEach(m => {
      au.push({ m, t, d: a * 0.9 });
      t += a;
    });
    t += 0.8;
    base.forEach(m => {
      au.push({ m, t, d: b * 0.9 });
      t += b;
    });
    return {
      p: 'La 2e version est-elle plus rapide ou plus lente ?',
      au,
      a: f ? 'Plus rapide' : 'Plus lente',
      o: ['Plus lente', 'Plus rapide'],
      one: 1,
    };
  },
  dict: it => {
    const P = it.pool.map(toM);
    let i = ri(0, P.length - 1);
    const seq = [P[i]];
    let g = 0;
    while (seq.length < it.len && g++ < 99) {
      i = Math.max(0, Math.min(P.length - 1, i + rnd([-2, -1, 1, 1, 2])));
      if (P[i] !== seq[seq.length - 1]) seq.push(P[i]);
    }
    const txt = s => s.map(nm).join(' – '),
      a = txt(seq),
      o = new Set([a]);
    g = 0;
    while (o.size < 4 && g++ < 99) {
      const v = [...seq];
      v[ri(0, v.length - 1)] = rnd(P);
      o.add(txt(v));
    }
    return {
      p: 'Quelle mélodie entends-tu ?',
      au: seq.map((m, j) => ({ m, t: j * 0.7, d: 0.6 })),
      a,
      o: shuf([...o]),
      one: 1,
    };
  },
};
let Q = null;
function openQuiz(it) {
  go('quiz');
  document.body.dataset.inst = it.inst || inst;
  Q = { it, i: 0, ok: 0, sl: it.sl ? 0 : -1, lock: false };
  Q.list = it.q
    ? shuf(it.q).map(x =>
        x.gen
          ? GEN[x.gen](x)
          : {
              p: x.p,
              a: x.a,
              o: shuf([x.a, ...x.o]),
              vis: x.g ? `<div class="glyph">${x.g}</div>` : '',
            }
      )
    : Array.from({ length: 10 }, () => GEN[it.gen](it));
  $('qtitle').textContent = it.t;
  $('qscore').textContent = '';
  qRender();
}
function qPlay() {
  const q = Q.list[Q.i];
  if (q && q.au) {
    ac();
    q.au.forEach(n => play(n.m, n.d, n.t + 0.05, 'piano'));
  }
}
function qRender() {
  const it = Q.it,
    body = $('qbody');
  hide('qfoot');
  scrollTo(0, 0);
  if (Q.sl >= 0) {
    const s = it.sl[Q.sl];
    $('qbar').style.width = '0%';
    body.innerHTML = `<div class="slide"><span class="small">Fiche ${Q.sl + 1} sur ${it.sl.length}</span><h2>${s.h}</h2>${s.v ? `<div class="qvis">${staffSvg(toList(s.v.n), s.v.c)}</div>` : ''}${s.g ? `<div class="glyph">${s.g}</div>` : ''}<p>${s.p}</p>${s.ex ? `<div class="exs">${s.ex.map((e, k) => `<button class="exb" data-ex="${k}"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>${e.l}</button>`).join('')}</div><p class="small">Écoute chaque exemple autant de fois que tu veux.</p>` : ''}</div><div class="dots">${it.sl.map((_, k) => `<i class="${k === Q.sl ? 'on' : ''}"></i>`).join('')}</div><button class="btn primary big2" id="qslide">${Q.sl < it.sl.length - 1 ? 'Suivant' : 'Passer au quiz'}</button>`;
    if (s.v) {
      ac();
      toList(s.v.n).forEach((e, k) =>
        e.ms.forEach(m => play(m, Math.min(e.d, 1) * 0.6, k * 0.45 + 0.1, 'piano'))
      );
    }
    return;
  }
  const q = Q.list[Q.i];
  $('qbar').style.width = (Q.i / Q.list.length) * 100 + '%';
  $('qscore').textContent = Q.ok + ' / ' + Q.list.length;
  Q.lock = false;
  body.innerHTML = `<p class="qp">${q.p}</p>${q.vis ? `<div class="qvis">${q.vis}</div>` : ''}${q.au ? `<div class="qvis"><button class="playb" id="qplay" aria-label="Réécouter"><svg width="46" height="46" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16 8a5 5 0 010 8M18.5 5.5a8.5 8.5 0 010 13" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button><span class="small">Touche pour réécouter</span></div>` : ''}<div class="qopts${q.one || q.o.some(x => x.length > 14) ? ' one' : ''}">${q.o.map((x, k) => `<button class="qo${q.ov ? ' qov' : ''}" data-qo="${k}" aria-label="Réponse ${k + 1}">${q.ov ? q.ov[x] : x}</button>`).join('')}</div>`;
  if (q.au) setTimeout(qPlay, 250);
}
function qSlide() {
  Q.sl++;
  if (Q.sl >= Q.it.sl.length) Q.sl = -1;
  qRender();
}
function qAnswer(k) {
  if (Q.lock) return;
  Q.lock = true;
  const q = Q.list[Q.i],
    ok = q.o[k] === q.a;
  if (ok) Q.ok++;
  document.querySelectorAll('.qo').forEach((b, j) => {
    if (q.o[j] === q.a) b.classList.add('ok');
    else if (j === k) b.classList.add('no');
  });
  const f = $('qfoot');
  f.className = 'qfoot ' + (ok ? 'ok' : 'no');
  f.hidden = false;
  $('qfm').textContent = ok
    ? rnd(['Bravo !', 'Exact !', 'Parfait !', 'Bien vu !', 'Oui !'])
    : 'Pas tout à fait';
  $('qfs').textContent = ok
    ? ''
    : q.ov
      ? 'La bonne réponse est en vert.'
      : 'La bonne réponse : ' + q.a;
  $('qscore').textContent = Q.ok + ' / ' + Q.list.length;
  if (!ok && q.au) setTimeout(qPlay, 300);
}
function qNext() {
  Q.i++;
  if (Q.i >= Q.list.length) qFinish();
  else qRender();
}
function qFinish() {
  hide('qfoot');
  $('qbar').style.width = '100%';
  const it = Q.it,
    n = Q.list.length,
    pct = Math.round((Q.ok / n) * 100),
    stars = starsOf(pct);
  const bst = store.get('solo-best') || {},
    key = it.inst + '-' + it.id + '-q';
  if (bst[key] == null || pct > bst[key]) {
    bst[key] = pct;
    store.set('solo-best', bst);
  }
  const xp = Q.ok * 5 + stars * 10;
  addXP(xp);
  const streak = markDay(),
    C = COURSE[it.inst],
    nx = C.l[it.n];
  seen(it, stars);
  {
    const S = stats();
    S.sess++;
    S.smax = Math.max(S.smax, streak);
    if (it.inst === 'solf' && stars >= 2 && bst[key] === pct)
      S.solf = (S.solf || 0) + (pct >= 80 ? 1 : 0);
    S.time.solf = (S.time.solf || 0) + n * 8;
    store.set('solo-stats', S);
  }
  setTimeout(checkBadges, 600);
  $('qbody').innerHTML =
    `<div class="rcard qres"><div class="bigstars">${[1, 2, 3].map(k => STAR(stars >= k)).join('')}</div><h2>${stars === 3 ? 'Parfait !' : stars === 2 ? 'Validé !' : stars === 1 ? 'Presque !' : 'À retravailler'}</h2>
  <div class="stats"><div class="a"><b>${Q.ok}/${n}</b><small>bonnes réponses</small></div><div class="x"><b>+${xp}</b><small>XP gagnés</small></div><div><b>${streak} j</b><small>série</small></div></div>
  <p class="prof"><strong>Ton prof :</strong> ${stars >= 2 ? (nx ? "C'est validé, la suite est débloquée. " : 'Tu as terminé ce parcours. ') : 'Il faut 80 % de bonnes réponses pour valider. '}${it.th ? 'Les fiches reviennent à chaque essai : relis-les si besoin.' : EARS[it.gen] ? "L'oreille se muscle avec la répétition : quelques minutes chaque jour valent mieux qu'une heure une fois." : "La lecture devient rapide avec la pratique : refais-le jusqu'à 3 étoiles."}</p>
  <div class="rbtns">${(() => {
    const d = dayAfter();
    return d ? `<button class="btn blue" data-dayi="${d.i}">${d.lab}</button>` : '';
  })()}${stars >= 2 && nx ? `<button class="btn blue" data-s="${lesIdx(nx.g)}">Leçon suivante</button>` : ''}<button class="btn primary" id="qre">Recommencer</button><button class="btn" data-go="home">Retour à l'accueil</button></div></div>`;
}

function playEx(str) {
  ac();
  let t = 0.05;
  toList(str).forEach(e => {
    e.ms.forEach(m => play(m, e.d * 0.5 * 0.9, t, 'piano'));
    t += e.d * 0.5;
  });
}
