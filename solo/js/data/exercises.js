/* Solo — Données : exercices de technique (onglet Exercices).
   Piano : les 5 doigts, l'indépendance des mains, Hanon, le passage du pouce, arpèges et accords.
   Autres instruments : agilité (ou vocalises), intervalles, rythme, transposés à la tessiture.
   Écriture : comme les morceaux (voir core.js), rf / lf = doigté main droite / main gauche,
   un chiffre par note seule (1 = pouce … 5 = auriculaire). */

/* outils d'écriture */
const q = (notes, d) =>
  notes
    .trim()
    .split(/\s+/)
    .map(n => n + ':' + d)
    .join(' '); // toutes les notes avec la même durée
const times = (notes, k) =>
  notes
    .trim()
    .split(/\s+/)
    .map(n => rep(n, k))
    .join(' '); // chaque note répétée k fois
const nTimes = (s, k) => Array(k).fill(s.trim()).join(' ');
const DEG = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const deg = (i, o) => DEG[((i % 7) + 7) % 7] + (o + Math.floor(i / 7)); // degré de la gamme de Do
/* un motif de degrés repris en montant d'un degré à chaque fois (Hanon), puis la note d'arrivée */
const climb = (pat, o, n = 7) => {
  const t = [];
  for (let r = 0; r < n; r++) pat.forEach(p => t.push(deg(r + p, o) + ':.5'));
  return t.join(' ') + ' ' + deg(n, o) + ':2';
};
/* gamme chromatique de a à b (comprises), en montant ou en descendant */
const chrom = (a, b) => {
  const [x, y] = [toM(a), toM(b)],
    st = x < y ? 1 : -1,
    o = [];
  for (let m = x; m !== y + st; m += st) o.push(mn(m));
  return o.join(' ');
};

/* ---------- piano ---------- */
const EX_PIANO = [
  {
    t: 'Les 5 doigts',
    d: 'Rendre chaque doigt fort, indépendant et égal : la base de toute la technique.',
    x: [
      P(
        'Chaque doigt à son tour, main droite',
        q(times('C4 D4 E4 F4 G4 F4 E4 D4', 4), '.5') + ' C4:2',
        {
          rf: times('1 2 3 4 5 4 3 2', 4) + ' 1',
          l: 1,
          d: 'Chaque doigt joue 4 fois sa touche pendant que les autres restent posés, sans bouger. Écoute : le 4e et le 5e doigt doivent sonner aussi fort que le pouce.',
        }
      ),
      PL(
        'Chaque doigt à son tour, main gauche',
        q(times('C3 D3 E3 F3 G3 F3 E3 D3', 4), '.5') + ' C3:2',
        {
          lf: times('5 4 3 2 1 2 3 4', 4) + ' 5',
          l: 1,
          d: "La même chose à la main gauche, souvent plus paresseuse : l'auriculaire (5) doit appuyer franchement, sans que la main bascule.",
        }
      ),
      P(
        'Doigts voisins, main droite',
        q(
          nTimes('C4 D4', 4) +
            ' ' +
            nTimes('D4 E4', 4) +
            ' ' +
            nTimes('E4 F4', 4) +
            ' ' +
            nTimes('F4 G4', 4),
          '.5'
        ) + ' C4:2',
        {
          rf:
            nTimes('1 2', 4) +
            ' ' +
            nTimes('2 3', 4) +
            ' ' +
            nTimes('3 4', 4) +
            ' ' +
            nTimes('4 5', 4) +
            ' 1',
          l: 1,
          d: 'Des trilles lents, deux doigts voisins à la fois. Les paires 3-4 et 4-5 sont les plus dures : le 4e doigt est lié au 3e par un tendon. Lève bien chaque doigt, poignet souple.',
        }
      ),
      PL(
        'Doigts voisins, main gauche',
        q(
          nTimes('C3 D3', 4) +
            ' ' +
            nTimes('D3 E3', 4) +
            ' ' +
            nTimes('E3 F3', 4) +
            ' ' +
            nTimes('F3 G3', 4),
          '.5'
        ) + ' C3:2',
        {
          lf:
            nTimes('5 4', 4) +
            ' ' +
            nTimes('4 3', 4) +
            ' ' +
            nTimes('3 2', 4) +
            ' ' +
            nTimes('2 1', 4) +
            ' 5',
          l: 1,
          d: 'À gauche, les paires difficiles sont 5-4 et 4-3. Va lentement : la régularité compte plus que la vitesse.',
        }
      ),
      P('Le 4e doigt', q(nTimes('E4 F4 E4 F4 G4 F4 E4 F4', 3), '.5') + ' E4:2', {
        rf: nTimes('3 4 3 4 5 4 3 4', 3) + ' 3',
        l: 2,
        d: "Le 4e doigt est le plus faible de la main. Ici il travaille sans arrêt : garde la main ronde et ne laisse pas le poignet tourner vers l'auriculaire.",
      }),
      P(
        'Notes sautées, main droite',
        q(nTimes('C4 E4 D4 F4 E4 G4 G4 E4 F4 D4 E4 C4', 2), '.5') + ' C4:2',
        {
          rf: nTimes('1 3 2 4 3 5 5 3 4 2 3 1', 2) + ' 1',
          l: 2,
          d: 'Des tierces brisées : un doigt sur deux. Les doigts sautent par-dessus leur voisin sans que la main se déplace.',
        }
      ),
      P('Les 5 doigts, mains ensemble', q(nTimes('C4 D4 E4 F4 G4 F4 E4 D4', 2), '.5') + ' C4:2', {
        hands: 'both',
        lh: q(nTimes('C3 D3 E3 F3 G3 F3 E3 D3', 2), '.5') + ' C3:2',
        rf: nTimes('1 2 3 4 5 4 3 2', 2) + ' 1',
        lf: nTimes('5 4 3 2 1 2 3 4', 2) + ' 5',
        l: 1,
        d: "Les deux mains jouent les mêmes notes, mais pas avec les mêmes doigts : quand la droite joue le pouce, la gauche joue l'auriculaire. Va lentement.",
      }),
    ],
  },
  {
    t: 'Indépendance des mains',
    d: "Apprendre à chaque main à faire autre chose que l'autre.",
    x: [
      P(
        'La gauche tient, la droite joue',
        q('C4 D4 E4 F4 G4 F4 E4 D4 E4 F4 G4 F4 E4 D4 C4 D4', '.5') + ' C4:4',
        {
          hands: 'both',
          lh: 'C3:4 G3:4 C3:4',
          rf: '1 2 3 4 5 4 3 2 3 4 5 4 3 2 1 2 1',
          lf: '5 1 5',
          l: 1,
          d: "La main gauche enfonce sa touche et la garde jusqu'au bout de la mesure pendant que la droite continue. Ne la lâche pas trop tôt.",
        }
      ),
      P('La droite tient, la gauche joue', 'E4:4 D4:4 C4:4', {
        hands: 'both',
        lh: q('C3 D3 E3 F3 G3 F3 E3 D3 C3 D3 E3 F3 G3 F3 E3 D3', '.5') + ' C3:4',
        rf: '3 2 1',
        lf: '5 4 3 2 1 2 3 4 5 4 3 2 1 2 3 4 5',
        l: 1,
        d: "Cette fois c'est la droite qui tient pendant que la gauche bouge. La main qui tient reste détendue : seul le doigt appuie.",
      }),
      P('Question et réponse', 'C4 D4 E4 F4 R:4 G4 F4 E4 D4 R:4 C4:4', {
        hands: 'both',
        lh: 'R:4 C3 D3 E3 F3 R:4 G3 F3 E3 D3 C3:4',
        rf: '1 2 3 4 5 4 3 2 1',
        lf: '5 4 3 2 1 2 3 4 5',
        l: 1,
        d: "Une main parle, l'autre répond. Pendant qu'une main joue, l'autre prépare ses doigts sur les bonnes touches.",
      }),
      P('Mouvement contraire', q(nTimes('C4 D4 E4 F4 G4 F4 E4 D4', 2), '.5') + ' C4:2', {
        hands: 'both',
        lh: q(nTimes('C3 B2 A2 G2 F2 G2 A2 B2', 2), '.5') + ' C3:2',
        rf: nTimes('1 2 3 4 5 4 3 2', 2) + ' 1',
        lf: nTimes('1 2 3 4 5 4 3 2', 2) + ' 1',
        l: 1,
        d: "Les mains s'écartent puis se rapprochent, en miroir : les deux pouces jouent ensemble, les auriculaires aussi. C'est plus naturel que les mains parallèles.",
      }),
      P('Croches contre noires', q(nTimes('C4 D4 E4 F4 G4 F4 E4 D4', 2), '.5') + ' C4:2', {
        hands: 'both',
        lh: nTimes('C3 E3 G3 E3', 2) + ' C3:2',
        rf: nTimes('1 2 3 4 5 4 3 2', 2) + ' 1',
        lf: nTimes('5 3 1 3', 2) + ' 5',
        l: 2,
        d: 'La droite joue deux notes pendant que la gauche en joue une. Compte « 1 et 2 et » : la gauche tombe sur les chiffres.',
      }),
      P('Noires contre croches', nTimes('C4 E4 G4 E4', 2) + ' C4:2', {
        hands: 'both',
        lh: q(nTimes('C3 D3 E3 F3 G3 F3 E3 D3', 2), '.5') + ' C3:2',
        rf: nTimes('1 3 5 3', 2) + ' 1',
        lf: nTimes('5 4 3 2 1 2 3 4', 2) + ' 5',
        l: 2,
        d: "Les rôles s'inversent : la gauche court, la droite marche. C'est souvent plus difficile dans ce sens.",
      }),
      P("Basse d'Alberti", 'E4:2 G4:2 F4:2 D4:2 D4:2 F4:2 E4:2 C4:2 C4:4', {
        hands: 'both',
        lh:
          q(
            nTimes('C3 G3 E3 G3', 2) +
              ' ' +
              nTimes('B2 G3 D3 G3', 4) +
              ' ' +
              nTimes('C3 G3 E3 G3', 2),
            '.5'
          ) + ' C3:4',
        rf: '3 5 4 2 2 4 3 1 1',
        lf: nTimes('5 1 3 1', 8) + ' 5',
        l: 2,
        d: 'Le grand classique de Mozart : basse, aigu, milieu, aigu. La main gauche reste légère et régulière, la mélodie chante par-dessus.',
      }),
      P(
        'Les mains décalées',
        'R:.5 E4:.5 R:.5 E4:.5 R:.5 F4:.5 R:.5 F4:.5 R:.5 G4:.5 R:.5 G4:.5 R:.5 F4:.5 R:.5 E4:.5 C4:2',
        {
          hands: 'both',
          lh: 'C3 C3 C3 C3 G3 G3 G3 G3 C3:2',
          rf: '3 3 4 4 5 5 4 3 1',
          lf: '5 5 5 5 1 1 1 1 5',
          l: 2,
          d: 'La gauche marque chaque temps, la droite joue juste entre deux : « 1 ET 2 ET ». Essaie ensuite le niveau Pro, avec le métronome.',
        }
      ),
      P('Trois contre deux', nTimes(q('C4 E4 G4', '1/3'), 4) + ' C4:2', {
        hands: 'both',
        lh: q(nTimes('C3 G3', 4), '.5') + ' C3:2',
        rf: nTimes('1 3 5', 4) + ' 1',
        lf: nTimes('5 1', 4) + ' 5',
        l: 3,
        d: 'Le défi des pianistes : 3 notes à droite pendant 2 à gauche. Les mains tombent ensemble sur chaque temps, et la 2e note de la gauche arrive pile entre la 2e et la 3e de la droite. Très lentement.',
      }),
    ],
  },
  {
    t: 'Agilité : Hanon',
    d: 'Charles-Louis Hanon, Le Pianiste virtuose (1873) : un motif qui monte la gamme pour délier les doigts.',
    x: [
      P('Hanon n° 1, main droite', climb([0, 2, 3, 4, 5, 4, 3, 2], 4), {
        rf: nTimes('1 2 3 4 5 4 3 2', 7) + ' 1',
        l: 2,
        d: "Le motif monte d'une note à chaque fois. Doigts bien levés, chaque note égale : c'est la régularité qui compte. Ensuite, essaie-le au niveau Pro en montant le tempo.",
      }),
      PL('Hanon n° 1, main gauche', climb([0, 2, 3, 4, 5, 4, 3, 2], 3), {
        lf: nTimes('5 4 3 2 1 2 3 4', 7) + ' 5',
        l: 2,
        d: "Même motif à la main gauche, une octave plus bas. L'auriculaire attaque chaque groupe : il doit sonner autant que le pouce.",
      }),
      P('Hanon n° 1, mains ensemble', climb([0, 2, 3, 4, 5, 4, 3, 2], 4), {
        hands: 'both',
        lh: climb([0, 2, 3, 4, 5, 4, 3, 2], 3),
        rf: nTimes('1 2 3 4 5 4 3 2', 7) + ' 1',
        lf: nTimes('5 4 3 2 1 2 3 4', 7) + ' 5',
        l: 2,
        d: "Les deux mains à l'octave, parfaitement ensemble. Si une main est en retard, reviens aux mains séparées.",
      }),
      P('Hanon n° 2, mains ensemble', climb([0, 2, 5, 4, 3, 4, 3, 2], 4), {
        hands: 'both',
        lh: climb([0, 2, 5, 4, 3, 4, 3, 2], 3),
        rf: nTimes('1 2 5 4 3 4 3 2', 7) + ' 1',
        lf: nTimes('5 4 1 2 3 2 3 4', 7) + ' 5',
        l: 3,
        d: "La main s'ouvre du 2e au 5e doigt, puis les doigts 3 et 4 travaillent en alternance. Garde la main ronde dans l'écart.",
      }),
      P('Hanon n° 3, mains ensemble', climb([0, 2, 5, 4, 3, 2, 3, 4], 4), {
        hands: 'both',
        lh: climb([0, 2, 5, 4, 3, 2, 3, 4], 3),
        rf: nTimes('1 2 5 4 3 2 3 4', 7) + ' 1',
        lf: nTimes('5 4 1 2 3 4 3 2', 7) + ' 5',
        l: 3,
        d: 'Variante du n° 2 : la fin du motif remonte vers le 4e doigt. Les doigts faibles (4 et 5) sont à la fête.',
      }),
    ],
  },
  {
    t: 'Passage du pouce et gammes',
    d: 'Sortir de la position des 5 doigts sans à-coup : le pouce glisse sous la main.',
    x: [
      P('Le pouce passe dessous', q('C4 D4 E4 F4 E4 D4 C4 D4 E4 F4 G4 F4 E4 D4', '.5') + ' C4:2', {
        rf: '1 2 3 1 3 2 1 2 3 1 2 1 3 2 1',
        l: 1,
        d: 'Après le Mi joué avec le 3e doigt, le pouce glisse sous la main pour jouer le Fa. Le poignet reste à la même hauteur, le coude suit.',
      }),
      P('Gamme de Do sur 2 octaves, main droite', scl('C4', MAJ, 2), {
        rf: '1 2 3 1 2 3 4 1 2 3 1 2 3 4 5 4 3 2 1 3 2 1 4 3 2 1 3 2 1',
        l: 2,
        d: 'Le pouce passe sous le 3e doigt, puis sous le 4e. En redescendant, le 3e et le 4e passent par-dessus le pouce.',
      }),
      PL('Gamme de Do sur 2 octaves, main gauche', scl('C2', MAJ, 2), {
        lf: '5 4 3 2 1 3 2 1 4 3 2 1 3 2 1 2 3 1 2 3 4 1 2 3 1 2 3 4 5',
        l: 2,
        d: 'À gauche, en montant, ce sont le 3e et le 4e doigt qui passent par-dessus le pouce.',
      }),
      P('Gamme de Do sur 2 octaves, mains ensemble', scl('C4', MAJ, 2), {
        hands: 'both',
        lh: scl('C3', MAJ, 2),
        rf: '1 2 3 1 2 3 4 1 2 3 1 2 3 4 5 4 3 2 1 3 2 1 4 3 2 1 3 2 1',
        lf: '5 4 3 2 1 3 2 1 4 3 2 1 3 2 1 2 3 1 2 3 4 1 2 3 1 2 3 4 5',
        l: 3,
        d: "Les passages de pouce ne tombent jamais en même temps aux deux mains : tout le défi est là. Très lentement d'abord.",
      }),
      P('Gamme de Sol, mains ensemble', scl('G4'), {
        hands: 'both',
        lh: scl('G3'),
        rf: FRH,
        lf: FLH,
        l: 2,
        d: 'Même doigté que Do : seul le Fa devient Fa♯, joué avec le 4e doigt à droite et le 2e à gauche.',
      }),
      P(
        'Gamme chromatique, main droite',
        q(chrom('C4', 'C5') + ' ' + chrom('B4', 'C#4'), '.5') + ' C4:2',
        {
          rf: '1 3 1 3 2 1 3 1 3 1 3 2 1 2 3 1 3 1 3 1 2 3 1 3 1',
          l: 2,
          d: 'Toutes les touches, blanches et noires. Le pouce sur les blanches, le 3e doigt sur les noires, et le 2e doigt sur Mi et Si.',
        }
      ),
    ],
  },
  {
    t: 'Arpèges, accords, extension',
    d: 'Ouvrir la main et poser plusieurs notes à la fois.',
    x: [
      P('Accords de Do, Fa et Sol', 'C4+E4+G4:2 C4+F4+A4:2 B3+D4+G4:2 C4+E4+G4:2', {
        hands: 'both',
        lh: 'C3:2 F2:2 G2:2 C3:2',
        l: 1,
        d: 'Les trois accords qui accompagnent des milliers de chansons. Doigtés à droite : 1-3-5, 1-4-5, 1-2-5. Les trois notes sonnent exactement ensemble.',
      }),
      P(
        'Renversements de Do',
        'C4+E4+G4:2 E4+G4+C5:2 G4+C5+E5:2 C5+E5+G5:2 G4+C5+E5:2 E4+G4+C5:2 C4+E4+G4:4',
        {
          l: 2,
          d: "Le même accord sous ses trois formes. Garde l'écart dans la main et déplace-la en bloc, sans regarder chaque doigt.",
        }
      ),
      PL(
        'Accords brisés, main gauche',
        q(
          nTimes('C3 E3 G3 E3', 2) +
            ' ' +
            nTimes('C3 F3 A3 F3', 2) +
            ' ' +
            nTimes('B2 D3 G3 D3', 2) +
            ' C3 E3 G3 E3',
          '.5'
        ) + ' C3:2',
        {
          lf: nTimes('5 3 1 3', 2) + ' ' + nTimes('5 2 1 2', 2) + ' ' + nTimes('5 3 1 3', 3) + ' 5',
          l: 1,
          d: "L'accompagnement le plus courant : la main gauche égrène l'accord note par note. Les doigts restent posés au-dessus des trois touches.",
        }
      ),
      P(
        'Arpège de Do, main droite',
        q('C4 E4 G4 C5 E5 G5', '.5') + ' C6:1 ' + q('G5 E5 C5 G4 E4', '.5') + ' C4:2',
        {
          rf: '1 2 3 1 2 3 5 3 2 1 3 2 1',
          l: 2,
          d: "Après le Sol joué avec le 3e doigt, le pouce passe sous la main jusqu'au Do suivant : un grand passage, poignet souple.",
        }
      ),
      PL(
        'Arpège de Do, main gauche',
        q('C2 E2 G2 C3 E3 G3', '.5') + ' C4:1 ' + q('G3 E3 C3 G2 E2', '.5') + ' C2:2',
        {
          lf: '5 4 2 1 4 2 1 2 4 1 2 4 5',
          l: 2,
          d: 'À gauche, le 4e doigt passe par-dessus le pouce en montant. Le bras accompagne, comme un essuie-glace.',
        }
      ),
      P('Les octaves', 'C4+C5 D4+D5 E4+E5 F4+F5 G4+G5 F4+F5 E4+E5 D4+D5 C4+C5:2', {
        l: 3,
        d: "Pouce et auriculaire, la main grande ouverte, les doigts du milieu relevés. Arrête-toi si la main se crispe : l'écart vient avec le temps.",
      }),
    ],
  },
];

/* ---------- guitare, violon, saxo, chant : exercices mélodiques ---------- */
const EX_TIP = {
  guitare: 'Doigt juste derrière la frette, pouce derrière le manche.',
  violon: 'Archet bien droit, les doigts tombent comme des petits marteaux sur la corde.',
  saxo: 'Souffle régulier, les doigts restent tout près des clés.',
  chant: 'Sur « a » ou « ou », sans forcer, en respirant par le ventre.',
};
const EX_MELO = inst => [
  {
    t: inst === 'chant' ? 'Vocalises : souplesse' : 'Agilité des doigts',
    d:
      inst === 'chant'
        ? 'Délier la voix, note après note, sans à-coup.'
        : 'Des doigts rapides, précis et réguliers.',
    x: [
      P('Les 5 notes', 'C4 D4 E4 F4 G4 F4 E4 D4 C4:2', {
        l: 1,
        d: 'Monte et descends 5 notes voisines, chaque note bien égale.',
      }),
      P('Notes voisines', 'C4 D4 C4 D4 D4 E4 D4 E4 E4 F4 E4 F4 F4 G4 F4 G4 G4:2', {
        l: 1,
        d: 'Deux notes voisines en alternance, comme un trille lent.',
      }),
      P('Tierces', 'C4 E4 D4 F4 E4 G4 F4 A4 G4 B4 A4 C5 B4 D5 C5:2', {
        l: 2,
        d: 'Une note sur deux : vise juste à chaque saut.',
      }),
      P('Gamme majeure', scl('C4'), {
        l: 1,
        d: 'La gamme, à monter et descendre sans ralentir au sommet.',
      }),
      P('Gamme en notes répétées', q(times('C4 D4 E4 F4 G4 A4 B4', 2), '.5') + ' C5:2', {
        l: 2,
        d: 'Chaque note deux fois, en croches : la deuxième aussi nette que la première.',
      }),
    ],
  },
  {
    t: 'Intervalles et sauts',
    d: 'Viser une note éloignée du premier coup.',
    x: [
      P('Arpège de Do', 'C4 E4 G4 C5 G4 E4 C4:2', { l: 1, d: "Les notes de l'accord, une à une." }),
      P('Quintes', 'C4 G4 D4 A4 E4 B4 F4 C5 C4:2', {
        l: 2,
        d: 'Des sauts de quinte : entends la note avant de la jouer.',
      }),
      P('Octaves', 'G3 G4 A3 A4 B3 B4 C4 C5 G3:2', {
        l: 3,
        d: 'La même note, une octave plus haut : le plus grand saut.',
      }),
      P('Accords de Do, Fa et Sol', 'C4 E4 G4 E4 C4 F4 A4 F4 B3 D4 G4 D4 C4:2', {
        l: 2,
        d: 'Les trois accords les plus courants, joués note par note.',
      }),
    ],
  },
  {
    t: 'Rythme',
    d: 'Jouer pile dans le temps : choisis le niveau Pro, le métronome vérifie.',
    x: [
      P(
        'Noires et croches',
        'C4 C4 C4:.5 C4:.5 C4 D4 D4 D4:.5 D4:.5 D4 E4:.5 E4:.5 E4 D4:.5 D4:.5 D4 C4:4',
        {
          l: 1,
          d: 'Compte « 1 et 2 et » : les croches vont deux fois plus vite que les noires.',
        }
      ),
      P('Notes pointées', 'C4:1.5 D4:.5 E4:1.5 F4:.5 G4:2 G4:2 F4:1.5 E4:.5 D4:1.5 C4:.5 C4:4', {
        l: 2,
        d: 'La note pointée dure un temps et demi, la suivante un demi temps : long-court, long-court.',
      }),
      P('Syncopes', 'C4:.5 D4 D4:.5 E4:.5 F4 F4:.5 G4:.5 A4 A4:.5 G4 C4:4', {
        l: 3,
        d: 'La note longue tombe entre deux temps : tiens-la sans précipiter la suivante.',
      }),
      P(
        'Triolets',
        q('C4 D4 E4', '1/3') +
          ' F4 ' +
          q('G4 F4 E4', '1/3') +
          ' D4 ' +
          q('C4 D4 E4', '1/3') +
          ' D4 C4:2',
        {
          l: 3,
          d: 'Trois notes égales dans un seul temps : « tri-o-let ».',
        }
      ),
    ],
  },
];

/* liste à plat, comme les leçons : chaque exercice a son instrument, son identifiant, sa catégorie */
const EXCAT = {},
  EXO = [];
for (const inst of ['piano', 'guitare', 'violon', 'saxo', 'chant']) {
  const cats = inst === 'piano' ? EX_PIANO : EX_MELO(inst),
    pre = 'x' + inst.slice(0, 2);
  EXCAT[inst] = cats.map((c, ci) => ({ t: c.t, d: c.d, n: c.x.length }));
  cats.forEach((c, ci) =>
    c.x.forEach(x =>
      EXO.push({
        hands: 'right',
        ...x,
        d: inst === 'piano' ? x.d : x.d + ' ' + EX_TIP[inst],
        inst,
        exo: 1,
        id: pre + (EXO.filter(e => e.inst === inst).length + 1),
        cat: ci,
        c: c.t,
        g: EXO.length,
      })
    )
  );
}
