/* Solo — Séance du jour : échauffement, révision, leçon, morceau, solfège */
let DAY = { cur: null };
function curLes(key) {
  const L = COURSE[key].l,
    i = L.findIndex((l, i) => unlocked(L, i) && lesStars(l) < 2);
  return L[i < 0 ? L.length - 1 : i];
}
function warmItem() {
  const pa = curLes('piano').u >= 5,
    k = dayN(today());
  const W = {
    piano: [
      {
        t: 'Les 5 doigts en Do',
        s: 'C4 D4 E4 F4 G4 F4 E4 D4 C4:2',
        lh: 'C3 D3 E3 F3 G3 F3 E3 D3 C3:2',
        rf: '1 2 3 4 5 4 3 2 1',
        lf: '5 4 3 2 1 2 3 4 5',
        d: 'Doigts arrondis, poignet souple. Chaque note bien égale, ni plus forte ni plus courte que les autres.',
      },
      {
        t: 'Les 5 doigts en Sol',
        s: 'G4 A4 B4 C5 D5 C5 B4 A4 G4:2',
        lh: 'G2 A2 B2 C3 D3 C3 B2 A2 G2:2',
        rf: '1 2 3 4 5 4 3 2 1',
        lf: '5 4 3 2 1 2 3 4 5',
        d: 'Même dessin de main, déplacé en Sol. Garde les doigts près des touches.',
      },
      {
        t: 'Gamme de Do',
        s: 'C4 D4 E4 F4 G4 A4 B4 C5 B4 A4 G4 F4 E4 D4 C4:2',
        lh: 'C3 D3 E3 F3 G3 A3 B3 C4 B3 A3 G3 F3 E3 D3 C3:2',
        rf: FRH,
        lf: FLH,
        d: 'Le pouce passe sous la main sans que le poignet bouge. Lentement et régulier.',
      },
    ],
    guitare: [
      {
        t: "L'araignée",
        s: 'F2 F#2 G2 G#2 A#2 B2 C3 C#3 D#3 E3 F3 F#3 F3 E3 D#3 C#3 C3 B2 A#2 G#2 G2 F#2 F2:2',
        fix: 1,
        d: 'Un doigt par case : index case 1, majeur 2, annulaire 3, auriculaire 4. Chaque note doit sonner clair.',
      },
      {
        t: 'Gamme de Do',
        s: 'C3 D3 E3 F3 G3 A3 B3 C4 B3 A3 G3 F3 E3 D3 C3:2',
        fix: 1,
        d: 'La gamme en première position. Pouce derrière le manche, doigts bien arqués.',
      },
    ],
    violon: [
      {
        t: 'Cordes à vide',
        s: 'G3:2 D4:2 A4:2 E5:2 A4:2 D4:2 G3:4',
        fix: 1,
        d: "Archet entier, son régulier du talon à la pointe. L'archet reste parallèle au chevalet.",
      },
      {
        t: 'Gamme de Ré',
        s: scl('D4'),
        fix: 1,
        d: 'Écoute chaque note : le Fa♯ et le Do♯ doivent être bien hauts.',
      },
      {
        t: 'Gamme de Sol',
        s: scl('G3'),
        fix: 1,
        d: 'Deux octaves de cordes. Change de corde en douceur, avec le coude.',
      },
    ],
    saxo: [
      {
        t: 'Sons filés',
        s: 'G4:4 A4:4 B4:4 C5:4 B4:4 A4:4 G4:4',
        fix: 1,
        wr: 1,
        d: "Une note longue par souffle, stable du début à la fin. Le ventre soutient l'air.",
      },
      {
        t: 'Gamme de Sol',
        s: scl('G4'),
        fix: 1,
        wr: 1,
        d: 'Doigts près des clés, souffle régulier, même en changeant de note.',
      },
    ],
    chant: [
      {
        t: 'Les 5 notes',
        s: 'C4 D4 E4 F4 G4 F4 E4 D4 C4:2 D4 E4 F#4 G4 A4 G4 F#4 E4 D4:2',
        d: "Sur « a », bien lié. La vocalise monte d'un ton à la 2e reprise. Ne force pas.",
      },
      {
        t: 'Notes tenues',
        s: 'E4:4 R:1 G4:4 R:1 C4:4',
        d: 'Inspire par le ventre et tiens chaque note sans que la ligne bouge.',
      },
      {
        t: "L'arpège",
        s: 'C4 E4 G4 E4 C4:2 D4 F#4 A4 F#4 D4:2',
        d: 'Sur « ou », doucement, mâchoire relâchée.',
      },
    ],
  };
  const L = W[inst] || W.piano,
    x = L[k % L.length];
  return {
    id: 'warm',
    c: 'Séance du jour',
    l: 1,
    rev: 1,
    hands: isPiano() && pa ? 'both' : 'right',
    ...x,
    t: 'Échauffement : ' + x.t,
  };
}
function daySong() {
  const last = store.get('solo-last');
  if (last && last.inst === inst) {
    const s = SONGS.find(x => x.id === last.id);
    if (s && okSong(s) && songStars(s) < 3) return s;
  }
  const ok = SONGS.filter(s => okSong(s) && (!s.bonus || owns('song:' + s.id)));
  return ok.find(s => s.l <= 2 && songStars(s) < 2) || ok[dayN(today()) % ok.length];
}
function dayGen() {
  const it = [
      { k: 'warm', ti: 'Échauffement', sub: warmItem().t.replace('Échauffement : ', ''), min: 2 },
    ],
    cl = curLes(inst),
    sg = daySong(),
    SL = COURSE.solf.l;
  let sl = curLes('solf');
  if (cl && sl && cl.t === sl.t)
    sl = SL.find(l => l.n > sl.n && lesStars(l) < 2 && l.t !== cl.t) || null;
  const D = dueList().filter(d => d.it !== cl && d.it !== sg && d.it !== sl && !d.it.rev);
  if (weakNotes().length)
    it.push({ k: 'rev', ti: 'Révision', sub: 'Tes notes difficiles', min: 2 });
  else if (D.length)
    it.push({
      k: 'due',
      ti: 'Révision',
      sub: D[0].it.t,
      id: D[0].it.id,
      ins: D[0].it.les ? D[0].it.inst : null,
      min: 3,
    });
  if (cl) it.push({ k: 'les', ti: 'Leçon du parcours', sub: cl.t, id: cl.id, ins: inst, min: 4 });
  if (sg) it.push({ k: 'song', ti: 'Morceau', sub: sg.t, id: sg.id, min: 4 });
  if (sl) it.push({ k: 'solf', ti: 'Solfège', sub: sl.t, id: sl.id, ins: 'solf', min: 2 });
  return { d: today(), inst, it, done: [] };
}
function dayPlan() {
  const A = store.get('solo-day') || {};
  let D = A[inst];
  if (!D || D.d !== today() || !D.it) {
    D = dayGen();
    for (const k in A) if (!A[k] || A[k].d !== today()) delete A[k];
    A[inst] = D;
    store.set('solo-day', A);
  }
  return D;
}
function dayMark() {
  if (!DAY.cur) return null;
  const A = store.get('solo-day') || {},
    D = A[DAY.inst];
  if (!D || D.d !== today()) return null;
  if (!D.done.includes(DAY.cur)) {
    D.done.push(DAY.cur);
    A[DAY.inst] = D;
    store.set('solo-day', A);
    if (D.done.length >= D.it.length) {
      addXP(30);
      const S = stats();
      S.days = (S.days || 0) + 1;
      store.set('solo-stats', S);
      setTimeout(() => {
        toast('Séance du jour terminée : +30 XP. À demain !');
        checkBadges();
      }, 900);
    }
  }
  return D;
}
function dayAfter() {
  const D = dayMark();
  if (!D) return null;
  const i = D.it.findIndex(x => !D.done.includes(x.k));
  if (i < 0) return null;
  return {
    i,
    lab:
      'Séance : ' + D.it[i].ti.toLowerCase() + ' (' + (D.done.length + 1) + '/' + D.it.length + ')',
  };
}
function dayOpen(i) {
  const D = dayPlan(),
    x = D.it[i];
  if (!x) return;
  DAY = { cur: x.k, inst };
  LOOP.on = false;
  SEG.on = false;
  if (x.k === 'warm') {
    REV = [warmItem()];
    song = ALL().length - 1;
    go('setup');
    return;
  }
  if (x.k === 'rev') {
    const r = revItem();
    if (r) {
      REV = [r];
      song = ALL().length - 1;
      go('setup');
    } else {
      dayMark();
      home();
    }
    return;
  }
  const s = x.ins
    ? LES.find(l => l.inst === x.ins && l.id === x.id)
    : SONGS.find(l => l.id === x.id);
  if (!s) {
    dayMark();
    home();
    return;
  }
  song = ALL().indexOf(s);
  if (s.q || s.gen) openQuiz(s);
  else go('setup');
}
function dayView() {
  const D = dayPlan(),
    N = D.it.length,
    n = D.it.filter(x => D.done.includes(x.k)).length,
    min = D.it.reduce((a, x) => a + x.min, 0),
    nx = D.it.findIndex(x => !D.done.includes(x.k));
  $('dayc').innerHTML =
    `<div class="dh"><div><b>${n >= N ? 'Séance du jour terminée' : 'Ta séance du jour'}</b><span class="small">${n >= N ? "Bravo ! La prochaine t'attend demain." : N + ' étapes, environ ' + min + ' minutes'}</span></div><span class="dpc">${n}/${N}</span></div>
 <ol class="dsteps">${D.it
   .map((x, i) => {
     const ok = D.done.includes(x.k);
     return `<li class="${ok ? 'ok' : i === nx ? 'nx' : ''}"><button data-dayi="${i}"><span class="dk">${ok ? '✓' : i + 1}</span><span><b>${x.ti}</b><small>${x.sub}</small></span></button></li>`;
   })
   .join('')}</ol>
 ${n < N ? `<button class="btn primary wide" data-dayi="${nx}">${n ? 'Continuer la séance' : 'Commencer la séance'}</button>` : ''}`;
}
