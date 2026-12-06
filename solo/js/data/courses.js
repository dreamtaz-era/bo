/* Solo — Données : cours de chaque instrument (unités, leçons, fiches de théorie, quiz).
   P = exercice, PL = exercice main gauche seule, S = morceau du répertoire, Th = théorie. */
const P = (t, s, o = {}) => ({ t, s, ...o });
const PL = (t, lh, o = {}) => ({ t, s: 'R:' + durS(lh), lh, hands: 'left', ...o });
const S = (ref, hands, d) => ({
  t: SG(ref).t + (hands ? HN[hands] : ''),
  ref,
  hands: hands || 'right',
  d: d || 'Un morceau complet. Commence en Facile, écoute-le, puis vise 2 étoiles.',
});
const Th = k => ({ t: TH[k].t, th: 1, sl: TH[k].sl, q: TH[k].q, d: 'Fiches et quiz.' });
const PAL = [
  ['#19c37d', '#0f9a60'],
  ['#2f6bff', '#1b4fd6'],
  ['#ff3d8b', '#c4155f'],
  ['#ffb000', '#c98a00'],
  ['#8a4dff', '#6a2fe0'],
  ['#00b3c7', '#008a99'],
  ['#ff7a1a', '#d65c00'],
  ['#ff5a36', '#d9401c'],
];
function course(p, units) {
  const U = [],
    L = [],
    n = units.length;
  units.forEach((u, i) => {
    U.push({ t: u[0], d: u[1], c: PAL[i % 8][0], c2: PAL[i % 8][1] });
    u[2].forEach(l =>
      L.push({ ...l, u: i, rl: i < n * 0.4 ? 'easy' : i < n * 0.8 ? 'mid' : 'pro' })
    );
  });
  return { u: U, l: L, p };
}

/* ===== Accords de guitare (positions ouvertes) ===== */
const EM = 'E2+B2+E3+G3+B3+E4',
  AM = 'A2+E3+A3+C4+E4',
  CM = 'C3+E3+G3+C4+E4',
  GM = 'G2+B2+D3+G3+B3+G4',
  DM = 'D3+A3+D4+F#4',
  DMI = 'D3+A3+D4+F4',
  EMA = 'E2+B2+E3+G#3+B3+E4',
  FM = 'F3+A3+C4+F4',
  G7 = 'G2+B2+D3+G3+B3+F4',
  AMA = 'A2+E3+A3+C#4+E4';
const chs = (...c) => c.map(x => (x.includes(':') ? x : x + ':4')).join(' ');
/* Théorie (fiches + quiz) et cours de solfège */
const TH = {
  voix: {
    t: 'Ta voix, comment ça marche',
    sl: [
      {
        h: 'Un instrument intérieur',
        p: "Ta voix naît dans le larynx, dans la gorge : l'air des poumons fait vibrer deux petits plis, les cordes vocales. Plus elles vibrent vite, plus le son est aigu.",
      },
      {
        h: 'La posture',
        p: 'Debout, pieds à plat écartés comme les épaules, genoux souples, dos droit sans être raide. Épaules basses et détendues, tête droite, comme tirée vers le haut par un fil.',
      },
      {
        h: 'Respirer par le ventre',
        p: "Inspire par le nez : c'est le ventre et le bas des côtes qui gonflent, pas les épaules. En chantant, laisse le ventre rentrer doucement pour que l'air sorte régulièrement.",
      },
      {
        h: 'Les premiers sons',
        p: 'Commence sur « ou », facile et doux, puis sur « a », bouche bien ouverte et mâchoire relâchée. Écoute la note avant de la chanter.',
        ex: [
          { l: 'Écouter un Sol', n: 'G4:4' },
          { l: 'Écouter un Do', n: 'C4:4' },
        ],
      },
    ],
    q: [
      {
        p: 'Où se trouvent les cordes vocales ?',
        a: 'Dans la gorge (le larynx)',
        o: ['Dans la poitrine', 'Dans le nez', 'Dans la bouche'],
      },
      {
        p: "En inspirant pour chanter, qu'est-ce qui gonfle ?",
        a: 'Le ventre et le bas des côtes',
        o: ['Les épaules', 'Les joues', 'Le haut de la poitrine'],
      },
      {
        p: 'Plus les cordes vocales vibrent vite, plus le son est…',
        a: 'Aigu',
        o: ['Grave', 'Fort', 'Long'],
      },
      {
        p: 'La bonne posture pour chanter :',
        a: 'Droit et détendu',
        o: ['Penché en avant', 'Épaules relevées', 'Tête en arrière'],
      },
    ],
  },
  justesse: {
    t: 'Chanter juste',
    sl: [
      {
        h: 'Chanter juste',
        p: "Chanter juste, c'est produire exactement la même hauteur que la note demandée. Dans Solo, la ligne jaune montre ta voix en direct : pose-la sur la barre bleue.",
      },
      {
        h: 'Écouter avant de chanter',
        p: "Écoute la note, imagine-la dans ta tête, puis chante-la. Un bon chanteur entend la note avant de l'émettre.",
        ex: [
          { l: 'Do', n: 'C4:2' },
          { l: 'Mi', n: 'E4:2' },
          { l: 'Sol', n: 'G4:2' },
        ],
      },
      {
        h: 'Trop bas, trop haut',
        p: 'Si ta ligne passe sous la barre, tu chantes trop bas : pense « plus haut », souris légèrement. Au-dessus, tu chantes trop haut : relâche.',
      },
      {
        h: "L'octave, c'est la même note",
        p: "Les hommes chantent souvent une octave plus bas que les femmes et les enfants. C'est la même note : Solo l'accepte.",
      },
    ],
    q: [
      {
        p: 'Ta ligne jaune passe sous la barre bleue : tu chantes…',
        a: 'Trop bas',
        o: ['Trop haut', 'Juste', 'Trop fort'],
      },
      {
        p: 'Avant de chanter une note, il faut…',
        a: "L'écouter et l'imaginer",
        o: ['Crier', 'Retenir son souffle', 'Fermer la bouche'],
      },
      {
        p: 'Un homme qui chante une octave sous une femme chante…',
        a: 'La même note',
        o: ['Faux', 'Une autre note', 'Plus fort'],
      },
    ],
  },
  souffle: {
    t: 'Le souffle et les phrases',
    sl: [
      {
        h: 'Le soutien',
        p: "Le souffle est le moteur de la voix. Soutenir, c'est garder le ventre actif pour que l'air sorte régulièrement : la note ne tremble pas et ne baisse pas en fin de souffle.",
      },
      {
        h: 'Où respirer',
        p: "On respire entre les phrases : aux virgules du texte, ou après une note longue. Jamais au milieu d'un mot.",
      },
      {
        h: "L'exercice du « sss »",
        p: "Inspire, puis souffle sur « sssss » le plus longtemps et le plus régulièrement possible. Vise 15 secondes, puis 20 : c'est le même souffle qu'en chantant.",
      },
    ],
    q: [
      {
        p: "Soutenir le son, c'est…",
        a: "Garder l'air régulier avec le ventre",
        o: ['Chanter plus fort', 'Serrer la gorge', 'Lever les épaules'],
      },
      {
        p: 'Où respire-t-on en chantant ?',
        a: 'Entre les phrases',
        o: ['Au milieu des mots', 'À chaque note', 'Jamais'],
      },
      {
        p: 'Une note qui baisse en fin de souffle manque de…',
        a: 'Soutien',
        o: ['Vitesse', 'Volume', 'Vibrato'],
      },
    ],
  },
  tessiture: {
    t: 'Tessiture et santé de la voix',
    sl: [
      {
        h: 'La tessiture',
        p: "C'est l'ensemble des notes que ta voix chante confortablement. Elle s'élargit avec le travail, petit à petit, jamais en forçant.",
      },
      {
        h: 'Voix de poitrine, voix de tête',
        p: "Dans le grave, la voix vibre dans la poitrine. Dans l'aigu, elle devient plus légère : c'est la voix de tête. Le passage entre les deux se travaille avec des glissés doux.",
      },
      {
        h: 'Prendre soin de sa voix',
        p: "Bois de l'eau, échauffe-toi avant de chanter, évite de crier. Si ça gratte ou fait mal, arrête : la voix a besoin de repos, comme un muscle.",
      },
    ],
    q: [
      {
        p: "La tessiture, c'est…",
        a: "Les notes que l'on chante confortablement",
        o: ['La force de la voix', 'Le timbre', 'La vitesse'],
      },
      {
        p: 'Si ta gorge fait mal en chantant…',
        a: "Tu t'arrêtes et tu te reposes",
        o: ['Tu forces plus', 'Tu chantes plus aigu', 'Tu cries'],
      },
      {
        p: "Dans l'aigu, la voix passe en…",
        a: 'Voix de tête',
        o: ['Voix de poitrine', 'Voix de ventre', 'Voix nasale'],
      },
    ],
  },
  interp: {
    t: 'Interpréter une chanson',
    sl: [
      {
        h: 'Les nuances',
        p: 'Piano (p) = doux, forte (f) = fort. Crescendo = de plus en plus fort, decrescendo = de plus en plus doux. Une chanson vivante ne reste jamais au même volume.',
      },
      {
        h: 'Le legato',
        p: "Chanter legato, c'est lier les notes sans couper le son, comme une ligne continue. C'est la base du beau chant.",
        ex: [{ l: 'Lié', n: 'C4 D4 E4 F4 G4:2' }],
      },
      {
        h: 'Diriger la phrase',
        p: 'Chaque phrase a un sommet : sa note la plus importante. Pense à ce que raconte la chanson et mène ta phrase vers ce sommet.',
      },
    ],
    q: [
      { p: '« Forte » veut dire…', a: 'Fort', o: ['Doux', 'Vite', 'Lié'] },
      {
        p: "Chanter legato, c'est…",
        a: 'Lier les notes',
        o: ['Détacher chaque note', 'Chanter fort', 'Chanter vite'],
      },
      {
        p: 'Crescendo veut dire…',
        a: 'De plus en plus fort',
        o: ['De plus en plus doux', 'De plus en plus vite', 'Sans bouger'],
      },
    ],
  },
  notes: {
    t: 'Les 7 notes',
    sl: [
      {
        h: 'Seulement 7 noms',
        p: 'Toute la musique occidentale utilise 7 noms de notes : Do, Ré, Mi, Fa, Sol, La, Si. Après Si, on recommence à Do.',
        v: { n: 'C4 D4 E4 F4 G4 A4 B4 C5' },
      },
      {
        h: "L'octave",
        p: "Du Do au Do suivant, on compte 8 notes (Do Ré Mi Fa Sol La Si Do) : cet écart s'appelle une octave. Les deux Do sonnent « pareil », l'un plus aigu que l'autre.",
        v: { n: 'C4 D4 E4 F4 G4 A4 B4 C5' },
      },
      {
        h: 'Grave et aigu',
        p: "Grave = son bas, comme une grosse voix. Aigu = son haut, comme un sifflet. Sur un piano, le grave est à gauche, l'aigu à droite.",
      },
    ],
    q: [
      { p: 'Quelle note vient après Mi ?', a: 'Fa', o: ['Sol', 'Ré', 'Si'] },
      { p: 'Après Si, on revient à…', a: 'Do', o: ['La', 'Ré', 'Mi'] },
      { p: 'Combien y a-t-il de noms de notes ?', a: '7', o: ['5', '8', '12'] },
      {
        p: "L'écart entre un Do et le Do suivant s'appelle…",
        a: 'Une octave',
        o: ['Une gamme', 'Un accord', 'Une mesure'],
      },
      { p: 'Quelle note vient avant Sol ?', a: 'Fa', o: ['La', 'Mi', 'Do'] },
      { p: 'Un son grave est…', a: 'Bas', o: ['Haut', 'Fort', 'Rapide'] },
    ],
  },
  staff: {
    t: 'Lire la portée',
    sl: [
      {
        h: 'La portée',
        p: "La musique s'écrit sur 5 lignes, la portée. Une note se pose sur une ligne ou entre deux lignes (dans un interligne). Plus elle est haute, plus elle est aiguë.",
        v: { n: 'E4 F4 G4 A4 B4 C5 D5' },
      },
      {
        h: 'La clé de sol',
        p: "La clé de sol s'enroule autour de la 2e ligne en partant du bas : cette ligne, c'est le Sol. Toutes les autres notes se lisent à partir de lui.",
        v: { n: 'G4:4' },
      },
      {
        h: 'Une astuce pour retenir',
        p: 'Les lignes, de bas en haut : Mi, Sol, Si, Ré, Fa. Les interlignes : Fa, La, Do, Mi.',
        v: { n: 'E4 G4 B4 D5 F5' },
      },
      {
        h: 'Les lignes en plus',
        p: 'Pour les notes plus graves ou plus aiguës, on ajoute de petites lignes. Le Do du milieu du piano est sur la première petite ligne sous la portée.',
        v: { n: 'C4:2 A5:2' },
      },
    ],
    q: [
      { gen: 'read', notes: ['E4', 'G4', 'B4', 'D5', 'F5'] },
      { gen: 'read', notes: ['F4', 'A4', 'C5', 'E5'] },
      { gen: 'read', notes: ['C4', 'D4', 'G4'] },
      { p: 'Combien de lignes a une portée ?', a: '5', o: ['4', '6', '7'] },
      {
        p: 'La clé de sol indique la note sur la…',
        a: '2e ligne',
        o: ['1re ligne', '3e ligne', '5e ligne'],
      },
      {
        p: 'Une note plus haute sur la portée est…',
        a: 'Plus aiguë',
        o: ['Plus grave', 'Plus longue', 'Plus forte'],
      },
    ],
  },
  rhythm: {
    t: 'Les durées',
    sl: [
      {
        h: 'Le temps',
        p: "La musique avance au rythme d'un battement régulier : le temps. On le compte comme on tape du pied : 1, 2, 3, 4.",
      },
      {
        h: 'Les figures',
        p: 'Ronde = 4 temps. Blanche = 2 temps. Noire = 1 temps. Croche = un demi-temps (2 croches dans une noire).',
        v: { n: 'B4:4 B4:2 B4 B4:.5' },
      },
      {
        h: 'Le point',
        p: 'Un point après une note ajoute la moitié de sa durée. Une blanche pointée dure 2 + 1 = 3 temps.',
        v: { n: 'B4:3' },
      },
      {
        h: 'La liaison',
        p: 'Une liaison (petit arc) entre deux notes de même hauteur les relie : on joue la première et on la tient pendant la durée des deux.',
      },
      {
        h: 'La mesure',
        p: 'Les temps sont groupés en mesures. En 4/4 : 4 temps par mesure (la plupart des chansons). En 3/4 : 3 temps, comme une valse ou Greensleeves.',
      },
    ],
    q: [
      { p: 'Une blanche dure…', a: '2 temps', o: ['1 temps', '4 temps', '3 temps'] },
      { p: 'Combien de croches dans une noire ?', a: '2', o: ['1', '3', '4'] },
      { p: 'Une blanche pointée dure…', a: '3 temps', o: ['2 temps', '4 temps', '2,5 temps'] },
      { p: 'Une ronde vaut combien de noires ?', a: '4', o: ['2', '3', '8'] },
      { p: 'En 3/4, une mesure contient…', a: '3 temps', o: ['4 temps', '2 temps', '6 temps'] },
      { gen: 'sym' },
      { gen: 'sym' },
    ],
  },
  alter: {
    t: 'Dièses et bémols',
    sl: [
      {
        h: 'Le demi-ton',
        p: "Le demi-ton est la plus petite distance entre deux notes : d'une touche du piano à sa voisine directe, blanche ou noire.",
      },
      {
        h: 'Le dièse ♯',
        p: "Le dièse monte la note d'un demi-ton. Fa♯ est la touche noire juste à droite du Fa.",
        v: { n: 'F4:2 F#4:2' },
      },
      {
        h: 'Le bémol ♭',
        p: "Le bémol descend la note d'un demi-ton. Si♭ est la touche noire juste à gauche du Si. Do♯ et Ré♭ sont la même touche : on dit qu'elles sont enharmoniques.",
      },
      {
        h: 'Les exceptions',
        p: "Entre Mi et Fa, et entre Si et Do, il n'y a pas de touche noire : ce sont déjà des demi-tons.",
      },
    ],
    q: [
      {
        p: 'Le dièse…',
        a: "Monte d'un demi-ton",
        o: ["Descend d'un demi-ton", "Monte d'un ton", 'Allonge la note'],
      },
      {
        p: 'Le bémol…',
        a: "Descend d'un demi-ton",
        o: ["Monte d'un demi-ton", "Descend d'une octave", 'Raccourcit la note'],
      },
      {
        p: 'Entre Mi et Fa, il y a…',
        a: 'Un demi-ton',
        o: ['Un ton', 'Deux tons', 'Une touche noire'],
      },
      { p: 'Do♯ est la même touche que…', a: 'Ré♭', o: ['Do♭', 'Si♯', 'Ré♯'] },
      {
        p: 'Où se trouve Fa♯ sur le piano ?',
        a: 'Juste à droite du Fa',
        o: ['Juste à gauche du Fa', 'Juste à droite du Sol', 'Sur le Mi'],
      },
    ],
  },
  scale: {
    t: 'Les gammes',
    sl: [
      {
        h: 'Une gamme',
        p: "Une gamme, ce sont les notes rangées de la plus grave à la plus aiguë, d'un Do au Do suivant par exemple. Une mélodie « en Do » utilise surtout ces notes.",
        v: { n: 'C4 D4 E4 F4 G4 A4 B4 C5' },
      },
      {
        h: 'La recette majeure',
        p: "Toute gamme majeure suit la même suite d'écarts : ton, ton, demi-ton, ton, ton, ton, demi-ton.",
      },
      {
        h: 'Do et Sol',
        p: "La gamme de Do majeur n'a que des touches blanches. Si on part de Sol avec la même recette, le Fa doit devenir Fa♯.",
        v: { n: 'G4 A4 B4 C5 D5 E5 F#5 G5' },
      },
    ],
    q: [
      { p: 'Combien de notes différentes dans une gamme majeure ?', a: '7', o: ['5', '8', '12'] },
      {
        p: 'La gamme de Do majeur utilise…',
        a: 'Que des touches blanches',
        o: ['Que des touches noires', 'Un Fa♯', 'Un Si♭'],
      },
      {
        p: 'Quelle altération dans la gamme de Sol majeur ?',
        a: 'Fa♯',
        o: ['Si♭', 'Do♯', 'Aucune'],
      },
      {
        p: "Les 2 premiers écarts d'une gamme majeure sont…",
        a: 'Ton, ton',
        o: ['Demi-ton, ton', 'Ton, demi-ton', 'Demi-ton, demi-ton'],
      },
      {
        p: 'Où sont les demi-tons dans la gamme de Do ?',
        a: 'Mi-Fa et Si-Do',
        o: ['Do-Ré et Fa-Sol', 'Ré-Mi et La-Si', 'Sol-La et Do-Ré'],
      },
    ],
  },
  chords: {
    t: 'Comment est fait un accord',
    sl: [
      {
        h: "L'accord parfait",
        p: "Un accord, c'est au moins 3 notes jouées ensemble. L'accord de base empile une note sur deux : Do, (Ré), Mi, (Fa), Sol.",
        v: { n: 'C4+E4+G4:4' },
      },
      {
        h: 'Ses 3 notes',
        p: "La note de départ s'appelle la fondamentale, puis viennent la tierce et la quinte. Do majeur = Do-Mi-Sol. Sol majeur = Sol-Si-Ré.",
      },
      {
        h: 'Majeur ou mineur',
        p: 'Tout se joue sur la tierce. Majeur (4 demi-tons) sonne joyeux. Mineur (3 demi-tons) sonne triste. La mineur = La-Do-Mi.',
        v: { n: 'A3+C4+E4:4' },
      },
    ],
    q: [
      {
        p: "Les notes de l'accord de Do majeur ?",
        a: 'Do – Mi – Sol',
        o: ['Do – Ré – Mi', 'Do – Fa – La', 'Do – Mi♭ – Sol'],
      },
      {
        p: "Les notes de l'accord de Sol majeur ?",
        a: 'Sol – Si – Ré',
        o: ['Sol – La – Si', 'Sol – Do – Mi', 'Sol – Si♭ – Ré'],
      },
      {
        p: 'Les notes de La mineur ?',
        a: 'La – Do – Mi',
        o: ['La – Do♯ – Mi', 'La – Ré – Fa', 'La – Si – Do'],
      },
      {
        p: 'Majeur et mineur se distinguent par…',
        a: 'La tierce',
        o: ['La fondamentale', 'La quinte', 'Le rythme'],
      },
      { p: 'Un accord mineur sonne plutôt…', a: 'Triste', o: ['Joyeux', 'Faux', 'Fort'] },
    ],
  },
  bass: {
    t: 'La clé de fa',
    sl: [
      {
        h: 'Pour les sons graves',
        p: "La main gauche du piano lit en clé de fa. Ses deux points entourent la 4e ligne : cette ligne, c'est le Fa.",
        v: { n: 'F3:4', c: 'F' },
      },
      {
        h: 'Les lignes',
        p: 'En clé de fa, les lignes de bas en haut sont : Sol, Si, Ré, Fa, La. Les interlignes : La, Do, Mi, Sol.',
        v: { n: 'G2 B2 D3 F3 A3', c: 'F' },
      },
      {
        h: 'Le Do du milieu',
        p: "Le Do du milieu du piano est sur la petite ligne au-dessus de la portée en clé de fa, et sous la portée en clé de sol. C'est le même Do.",
        v: { n: 'C4:4', c: 'F' },
      },
    ],
    q: [
      { gen: 'read', clef: 'F', notes: ['G2', 'B2', 'D3', 'F3', 'A3'] },
      { gen: 'read', clef: 'F', notes: ['A2', 'C3', 'E3', 'G3'] },
      { gen: 'read', clef: 'F', notes: ['C3', 'F3', 'C4'] },
      {
        p: 'La clé de fa indique le Fa sur la…',
        a: '4e ligne',
        o: ['2e ligne', '3e ligne', '5e ligne'],
      },
      {
        p: 'Au piano, la clé de fa sert surtout à…',
        a: 'La main gauche',
        o: ['La main droite', 'Les pédales', 'Le tempo'],
      },
    ],
  },
  tab: {
    t: 'Tablatures et diagrammes',
    sl: [
      {
        h: 'La tablature',
        p: '6 lignes = les 6 cordes. La ligne du haut est la corde la plus fine (Mi aigu). Un chiffre indique la case à jouer, 0 = corde à vide.',
      },
      {
        h: "Le diagramme d'accord",
        p: 'On dessine le manche debout : les traits verticaux sont les cordes (Mi grave à gauche), les points sont les doigts. O = corde à vide, X = ne pas jouer.',
      },
      {
        h: 'Les doigts',
        p: 'Main gauche : 1 index, 2 majeur, 3 annulaire, 4 auriculaire. En première position, le doigt correspond souvent au numéro de case.',
      },
    ],
    q: [
      {
        p: 'En tablature, la ligne du haut est…',
        a: 'La corde de Mi aigu',
        o: ['La corde de Mi grave', 'La corde de Sol', 'La corde de La'],
      },
      {
        p: 'Le chiffre 0 en tablature veut dire…',
        a: 'Corde à vide',
        o: ['Ne pas jouer', 'Case 10', 'Silence'],
      },
      {
        p: "Sur un diagramme d'accord, X veut dire…",
        a: 'Ne pas jouer cette corde',
        o: ['Jouer à vide', 'Barré', 'Case 10'],
      },
      { p: 'Le doigt 3 est…', a: "L'annulaire", o: ["L'index", 'Le majeur', 'Le pouce'] },
      { p: 'Combien de cordes a une guitare classique ?', a: '6', o: ['4', '5', '12'] },
    ],
  },
  vio: {
    t: "Le violon et l'archet",
    sl: [
      {
        h: 'Les 4 cordes',
        p: 'De la plus grave à la plus aiguë : Sol, Ré, La, Mi. Chaque corde est une quinte au-dessus de la précédente.',
        v: { n: 'G3 D4 A4 E5' },
      },
      {
        h: 'Les doigts',
        p: 'Le pouce ne joue pas. 1 index, 2 majeur, 3 annulaire, 4 auriculaire. Le 4e doigt donne la même note que la corde à vide suivante.',
      },
      {
        h: "L'archet",
        p: "Tiré = l'archet part vers la droite. Poussé = il revient vers la gauche. Une note longue utilise beaucoup d'archet, une note courte un petit morceau.",
      },
    ],
    q: [
      {
        p: "Les cordes du violon, du grave à l'aigu ?",
        a: 'Sol – Ré – La – Mi',
        o: ['Mi – La – Ré – Sol', 'Do – Sol – Ré – La', 'Sol – Do – Mi – La'],
      },
      { p: "Les cordes sont espacées d'une…", a: 'Quinte', o: ['Tierce', 'Octave', 'Quarte'] },
      {
        p: "« Tiré » veut dire que l'archet va…",
        a: 'Vers la droite',
        o: ['Vers la gauche', 'Vers le haut', 'Nulle part'],
      },
      { p: 'Le 4e doigt sur la corde de La donne…', a: 'Mi', o: ['Ré', 'Fa', 'Sol'] },
      { p: 'Le violon se lit en…', a: 'Clé de sol', o: ['Clé de fa', "Clé d'ut", 'Tablature'] },
    ],
  },
  sax: {
    t: 'Un instrument transpositeur',
    sl: [
      {
        h: 'Écrit et entendu',
        p: 'Le saxophone alto est en Mi♭ : quand tu lis et joues un Do, on entend un Mi♭. Les partitions de saxo sont écrites pour ça.',
      },
      {
        h: 'Pourquoi ?',
        p: 'Grâce à ça, tous les saxophones (soprano, alto, ténor) utilisent les mêmes doigtés pour les mêmes notes écrites. Dans Solo, les noms affichés sont les notes écrites.',
      },
      {
        h: 'Le son',
        p: "Le son vient de l'anche qui vibre contre le bec. Lèvres fermes, souffle régulier avec le ventre. La clé d'octave, au pouce gauche, fait monter d'une octave.",
      },
    ],
    q: [
      { p: 'Le saxophone alto est en…', a: 'Mi♭', o: ['Do', 'Si♭', 'Fa'] },
      { p: 'Un Do écrit au sax alto sonne…', a: 'Mi♭', o: ['Do', 'Si♭', 'La'] },
      {
        p: "La clé d'octave se joue avec…",
        a: 'Le pouce gauche',
        o: ['Le pouce droit', "L'index gauche", 'Le petit doigt'],
      },
      {
        p: 'Le son du saxo vient de…',
        a: "L'anche",
        o: ["La clé d'octave", 'Le pavillon', 'Les tampons'],
      },
      { p: 'Le souffle doit venir…', a: 'Du ventre', o: ['Des joues', 'De la gorge', 'Du nez'] },
    ],
  },
  minor: {
    t: 'Le mode mineur',
    sl: [
      {
        h: 'Majeur et mineur',
        p: 'Une gamme mineure sonne plus sombre, plus triste. La gamme de La mineur utilise les mêmes touches blanches que Do majeur, mais en partant de La.',
        v: { n: 'A3 B3 C4 D4 E4 F4 G4 A4' },
      },
      {
        h: 'Les relatives',
        p: 'Chaque gamme majeure a une « relative » mineure qui part de sa 6e note : Do majeur et La mineur, Sol majeur et Mi mineur, Fa majeur et Ré mineur. Elles partagent les mêmes notes.',
      },
      {
        h: "L'accord mineur",
        p: "C'est la tierce mineure (3 demi-tons) qui donne la couleur. La mineur = La-Do-Mi. Ré mineur = Ré-Fa-La. Mi mineur = Mi-Sol-Si.",
        v: { n: 'A3+C4+E4:2 D4+F4+A4:2' },
      },
    ],
    q: [
      {
        p: 'La gamme de La mineur utilise…',
        a: 'Les mêmes notes que Do majeur',
        o: ['Un Fa♯', 'Que des touches noires', 'Un Si♭'],
      },
      {
        p: 'La relative mineure de Do majeur ?',
        a: 'La mineur',
        o: ['Mi mineur', 'Ré mineur', 'Do mineur'],
      },
      {
        p: 'La relative mineure de Sol majeur ?',
        a: 'Mi mineur',
        o: ['La mineur', 'Si mineur', 'Ré mineur'],
      },
      {
        p: 'Les notes de Ré mineur ?',
        a: 'Ré – Fa – La',
        o: ['Ré – Fa♯ – La', 'Ré – Sol – Si', 'Ré – Mi – Fa'],
      },
      {
        p: 'Le mode mineur sonne plutôt…',
        a: 'Sombre ou triste',
        o: ['Joyeux et brillant', 'Faux', 'Plus rapide'],
      },
    ],
  },
  keysig: {
    t: "L'armure",
    sl: [
      {
        h: "L'armure",
        p: "Les dièses ou bémols placés au début de chaque ligne, juste après la clé, forment l'armure. Ils s'appliquent à toutes les notes du même nom, dans tout le morceau.",
      },
      {
        h: "L'ordre des dièses",
        p: 'Toujours le même ordre : Fa, Do, Sol, Ré, La, Mi, Si. 1 dièse (Fa♯) = Sol majeur. 2 dièses (Fa♯, Do♯) = Ré majeur.',
      },
      {
        h: "L'ordre des bémols",
        p: "L'ordre inverse : Si, Mi, La, Ré, Sol, Do, Fa. 1 bémol (Si♭) = Fa majeur. 2 bémols (Si♭, Mi♭) = Si♭ majeur.",
      },
      {
        h: 'Le bécarre ♮',
        p: "Le bécarre annule un dièse ou un bémol : la note redevient naturelle jusqu'à la fin de la mesure.",
      },
    ],
    q: [
      {
        p: "1 dièse à l'armure, c'est…",
        a: 'Sol majeur',
        o: ['Ré majeur', 'Fa majeur', 'Do majeur'],
      },
      { p: 'Le premier dièse est toujours…', a: 'Fa♯', o: ['Do♯', 'Sol♯', 'Si♯'] },
      { p: 'Le premier bémol est toujours…', a: 'Si♭', o: ['Mi♭', 'La♭', 'Fa♭'] },
      { p: "Fa majeur a à l'armure…", a: '1 bémol', o: ['1 dièse', '2 dièses', 'Rien'] },
      {
        p: 'Le bécarre sert à…',
        a: 'Annuler une altération',
        o: ["Monter d'une octave", 'Allonger la note', 'Répéter la mesure'],
      },
      { p: "2 dièses, c'est…", a: 'Ré majeur', o: ['Sol majeur', 'La majeur', 'Mi majeur'] },
    ],
  },
  intervals: {
    t: 'Les intervalles',
    sl: [
      {
        h: 'Mesurer un écart',
        p: "Un intervalle est l'écart entre deux notes. On compte les deux notes et celles entre elles : Do-Ré-Mi = 3 notes, donc Do-Mi est une tierce.",
        v: { n: 'C4 E4' },
      },
      {
        h: 'Les noms',
        p: 'Seconde (Do-Ré), tierce (Do-Mi), quarte (Do-Fa), quinte (Do-Sol), sixte (Do-La), septième (Do-Si), octave (Do-Do).',
        v: { n: 'C4 D4 C4 E4 C4 F4 C4 G4 C4 C5' },
      },
      {
        h: "Les retenir à l'oreille",
        p: 'Associe chaque intervalle à un début de chanson : la seconde ouvre Frère Jacques (Do-Ré), la tierce When the Saints (Do-Mi), la quarte Amazing Grace (Sol-Do), la quinte Ah ! vous dirai-je (Do-Sol).',
      },
    ],
    q: [
      { p: "Do-Mi, c'est…", a: 'Une tierce', o: ['Une seconde', 'Une quarte', 'Une quinte'] },
      { p: "Do-Sol, c'est…", a: 'Une quinte', o: ['Une quarte', 'Une sixte', 'Une tierce'] },
      { p: "Ré-Mi, c'est…", a: 'Une seconde', o: ['Une tierce', 'Une octave', 'Une quarte'] },
      {
        p: "Do grave et Do aigu, c'est…",
        a: 'Une octave',
        o: ['Une septième', 'Une quinte', 'Un unisson'],
      },
      { p: "Mi-La, c'est…", a: 'Une quarte', o: ['Une tierce', 'Une quinte', 'Une sixte'] },
      {
        p: 'Ah ! vous dirai-je commence par…',
        a: 'Une quinte',
        o: ['Une seconde', 'Une tierce', 'Une octave'],
      },
    ],
  },
  tempo: {
    t: 'Tempo et nuances',
    sl: [
      {
        h: 'Le tempo',
        p: 'Le tempo est la vitesse du morceau, en battements par minute (bpm). Lento = lent, Moderato = modéré, Allegro = rapide, Presto = très rapide.',
      },
      {
        h: 'Les nuances',
        p: 'p (piano) = doux. f (forte) = fort. mf = moyennement fort. Crescendo = de plus en plus fort. Decrescendo = de moins en moins fort.',
      },
      {
        h: 'Le phrasé',
        p: 'Legato : les notes sont liées, sans coupure. Staccato (un point au-dessus de la note) : les notes sont courtes et détachées.',
      },
    ],
    q: [
      { p: 'Allegro veut dire…', a: 'Rapide', o: ['Lent', 'Doux', 'Fort'] },
      { p: 'Un p sous la note veut dire…', a: 'Doux', o: ['Fort', 'Pause', 'Pédale'] },
      {
        p: "Crescendo, c'est…",
        a: 'De plus en plus fort',
        o: ['De plus en plus vite', 'De moins en moins fort', 'Répéter'],
      },
      {
        p: "Staccato, c'est…",
        a: 'Notes courtes et détachées',
        o: ['Notes liées', 'Notes très longues', 'Notes fortes'],
      },
      {
        p: 'Le tempo se mesure en…',
        a: 'Battements par minute',
        o: ['Notes par mesure', 'Secondes par note', 'Décibels'],
      },
      { p: "Legato, c'est…", a: 'Notes liées', o: ['Notes détachées', 'Notes rapides', 'Silence'] },
    ],
  },
  rests: {
    t: 'Les silences',
    sl: [
      {
        h: 'Compter le silence',
        p: 'Un silence se compte comme une note, mais on ne joue pas. Chaque figure de note a son silence de même durée.',
      },
      {
        h: 'Les 4 silences',
        p: 'Pause = 4 temps (comme la ronde). Demi-pause = 2 temps (blanche). Soupir = 1 temps (noire). Demi-soupir = ½ temps (croche).',
        g: '𝄻 𝄼 𝄽 𝄾',
      },
      {
        h: 'Pause ou demi-pause ?',
        p: 'La pause est accrochée sous la 4e ligne, la demi-pause est posée sur la 3e. Astuce : la pause, plus longue, est plus « lourde » et pend.',
      },
    ],
    q: [
      {
        p: "Ce silence s'appelle…",
        g: '𝄽',
        a: 'Soupir',
        o: ['Pause', 'Demi-soupir', 'Demi-pause'],
      },
      {
        p: "Ce silence s'appelle…",
        g: '𝄾',
        a: 'Demi-soupir',
        o: ['Soupir', 'Pause', 'Demi-pause'],
      },
      { p: 'Le soupir dure…', a: '1 temps', o: ['2 temps', '½ temps', '4 temps'] },
      { p: 'La pause dure…', a: '4 temps', o: ['2 temps', '1 temps', '3 temps'] },
      {
        p: 'La demi-pause a la même durée que…',
        a: 'La blanche',
        o: ['La ronde', 'La noire', 'La croche'],
      },
    ],
  },
  meter: {
    t: 'La mesure',
    sl: [
      {
        h: 'Temps forts et faibles',
        p: 'Dans une mesure, le premier temps est le plus fort. En 4/4 : FORT-faible-moyen-faible. En 3/4 : FORT-faible-faible, comme une valse.',
      },
      {
        h: 'Lire le chiffrage',
        p: "Le chiffre du haut donne le nombre de temps par mesure, celui du bas l'unité de temps : 4 = la noire. 3/4 = 3 noires par mesure, 2/4 = 2 noires.",
      },
      {
        h: 'Le 6/8',
        p: 'En 6/8, la mesure contient 6 croches groupées par 3 : on la bat en 2 temps qui balancent. Row, row, row your boat est en 6/8.',
      },
      {
        h: 'La levée',
        p: "Quand un morceau commence avant le premier temps fort, ces notes s'appellent une levée (ou anacrouse). Amazing Grace et Joyeux anniversaire commencent par une levée.",
      },
    ],
    q: [
      {
        p: 'Dans une mesure, le temps le plus fort est…',
        a: 'Le premier',
        o: ['Le dernier', 'Le deuxième', 'Ils sont tous pareils'],
      },
      {
        p: 'En 3/4, il y a…',
        a: '3 noires par mesure',
        o: ['3 blanches par mesure', '4 noires par mesure', '3 croches par mesure'],
      },
      {
        p: 'Le chiffre 4 en bas du chiffrage représente…',
        a: 'La noire',
        o: ['La blanche', 'La ronde', 'La croche'],
      },
      {
        p: 'Joyeux anniversaire commence par…',
        a: 'Une levée',
        o: ['Un temps fort', 'Un silence', 'Un accord'],
      },
      { p: 'Le 6/8 se bat en…', a: '2 temps', o: ['6 temps', '3 temps', '8 temps'] },
    ],
  },
};
/* ===== Piano ===== */
const ALB =
  'C3:.5 G3:.5 E3:.5 G3:.5 C3:.5 G3:.5 E3:.5 G3:.5 C3:.5 A3:.5 F3:.5 A3:.5 C3:.5 A3:.5 F3:.5 A3:.5 B2:.5 G3:.5 D3:.5 G3:.5 B2:.5 G3:.5 D3:.5 G3:.5 C3:.5 G3:.5 E3:.5 G3:.5 C3:2';
const ALBF = '5 1 3 1 5 1 3 1 5 1 2 1 5 1 2 1 5 1 3 1 5 1 3 1 5 1 3 1 5';
const C_PIANO = course('les', [
  [
    'Découvrir le clavier',
    'Trouver les notes et poser ses 5 doigts.',
    [
      Th('notes'),
      P('Trouve les Do', 'C4:2 C5:2 C4:2 C3:2 C4:4', {
        hands: 'right',
        rf: '1 1 1 1 1',
        d: 'Le Do est la touche blanche juste à gauche des groupes de 2 touches noires. Joue-les tous avec le pouce.',
      }),
      P('Les touches noires', 'C#4 D#4 C#4 D#4 F#4 G#4 A#4 G#4 F#4:2 C#4+D#4:2 F#4+G#4+A#4:4', {
        hands: 'right',
        rf: '2 3 2 3 2 3 4 3 2',
        d: 'Les touches noires vont par groupes de 2 et de 3 : ce sont tes repères pour te retrouver sur le clavier.',
      }),
      P('Do, Ré, Mi', 'C4 D4 E4:2 E4 D4 C4:2 C4 D4 E4 D4 C4:4', {
        hands: 'right',
        d: 'Pouce sur le Do, index sur le Ré, majeur sur le Mi. Chaque doigt garde sa touche.',
      }),
      P('Les 5 doigts, main droite', 'C4 D4 E4 F4 G4:2 G4 F4 E4 D4 C4:2 C4 E4 G4 E4 C4:4', {
        hands: 'right',
        d: 'Un doigt par touche, de Do à Sol. Garde la main ronde, comme si tu tenais une balle.',
      }),
      PL('Les 5 doigts, main gauche', 'C3 D3 E3 F3 G3:2 G3 F3 E3 D3 C3:2 C3 E3 G3 E3 C3:4', {
        d: "À la main gauche, c'est l'inverse : le petit doigt (5) sur le Do, le pouce (1) sur le Sol.",
      }),
      S('hot', 'right', 'Ton tout premier morceau, avec seulement 3 notes : Mi, Ré, Do.'),
    ],
  ],
  [
    'Premières mélodies',
    'Jouer des airs connus à la main droite.',
    [
      Th('staff'),
      S('mary', 'right'),
      S('lune', 'right', 'La dernière phrase sort de la position : laisse ta main glisser.'),
      P('Sauts dans la main', 'C4 E4 G4:2 G4 E4 C4:2 D4 F4 E4 G4 C4:4', {
        hands: 'right',
        d: 'Tu sautes une touche sur deux sans bouger la main.',
      }),
      S('maman', 'right'),
    ],
  ],
  [
    'Le rythme',
    'Notes longues, notes courtes et croches.',
    [
      Th('rhythm'),
      P('Blanches et noires', 'C4:2 C4:2 D4 D4 E4:2 E4 E4 D4 D4 C4:4', {
        hands: 'right',
        d: 'Une barre longue = une note tenue. Compte : 1-2 pour une blanche, 1 pour une noire.',
      }),
      P('Les croches', 'C4:.5 D4:.5 E4 E4:.5 D4:.5 C4 C4:.5 C4:.5 D4:.5 D4:.5 E4 C4:2', {
        hands: 'right',
        d: 'Deux croches = deux notes rapides dans un seul temps.',
      }),
      S('jacques', 'right'),
      S('row', 'right', 'Un morceau à 6/8 : ça balance comme une barque.'),
    ],
  ],
  [
    'La main gauche',
    "Donner autant d'agilité à la main gauche.",
    [
      Th('bass'),
      PL('Basses Do et Sol', 'C3:2 G2:2 C3:2 G2:2 C3 G2 C3 G2 C3:4', {
        lf: '1 5 1 5 1 5 1 5 1',
        d: 'Pouce sur le Do, petit doigt sur le Sol plus grave.',
      }),
      PL('Marie avait un mouton, main gauche', tr(SG('mary').s, -12), {
        d: 'La mélodie, jouée cette fois par la main gauche.',
      }),
      PL('Au clair de la lune, main gauche', tr('C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4', -12), {
        d: 'Même mélodie, une octave plus bas.',
      }),
      S('maman', 'left', 'Seulement la main gauche du morceau : Do, Fa et Sol.'),
    ],
  ],
  [
    'Coordination des mains',
    'Faire travailler les deux mains ensemble.',
    [
      P('Question-réponse', 'C4 D4 E4:2 R:4 E4 F4 G4:2 R:4 G4 F4 E4 D4 C4:4', {
        hands: 'both',
        lh: 'R:4 C3 D3 E3:2 R:4 E3 F3 G3:2 G3 F3 E3 D3 C3:4',
        d: "Une main joue, l'autre répond. À la fin, les deux jouent ensemble.",
      }),
      P('Mains ensemble', 'C4 D4 E4 F4 G4:2 G4 F4 E4 D4 C4:2', {
        hands: 'both',
        lh: 'C3 D3 E3 F3 G3:2 G3 F3 E3 D3 C3:2',
        d: 'Même mélodie aux deux mains, mais pas les mêmes doigts.',
      }),
      P('Mouvement contraire', 'C4 D4 E4 F4 G4:2 G4 F4 E4 D4 C4:2', {
        hands: 'both',
        lh: 'C3 B2 A2 G2 F2:2 F2 G2 A2 B2 C3:2',
        rf: '1 2 3 4 5 5 4 3 2 1',
        lf: '1 2 3 4 5 5 4 3 2 1',
        d: "Les mains s'écartent puis se rapprochent, comme un miroir.",
      }),
      P("Une main tient, l'autre bouge", 'C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 G4 E4 D4:2 C4:2', {
        hands: 'both',
        lh: 'C3:4 G2:4 C3:4 G2:2 C3:2',
        lf: '1 5 1 5 1',
        d: 'La main gauche garde la note pendant que la droite continue.',
      }),
      S('lune', 'both', 'Ton premier morceau complet à deux mains.'),
    ],
  ],
  [
    'Premiers morceaux à 2 mains',
    'Des airs entiers avec accompagnement.',
    [
      S('hot', 'both'),
      S('mary', 'both'),
      S('london', 'both'),
      S('joie', 'both'),
      S('petitjean', 'both'),
    ],
  ],
  [
    'Nouvelle position : Sol',
    'Déplacer la main sur une autre position.',
    [
      P('Position de Sol, main droite', 'G4 A4 B4 C5 D5:2 D5 C5 B4 A4 G4:2 G4 B4 D5 B4 G4:4', {
        hands: 'right',
        rf: '1 2 3 4 5 5 4 3 2 1 1 3 5 3 1',
        d: "Pouce sur le Sol, puis un doigt par touche jusqu'au Ré.",
      }),
      PL('Position de Sol, main gauche', 'G2 A2 B2 C3 D3:2 D3 C3 B2 A2 G2:2 G2 B2 D3 B2 G2:4', {
        lf: '5 4 3 2 1 1 2 3 4 5 5 3 1 3 5',
        d: 'Petit doigt sur le Sol grave, pouce sur le Ré.',
      }),
      P('Mains ensemble en Sol', 'G4 A4 B4 C5 D5:2 D5 C5 B4 A4 G4:2', {
        hands: 'both',
        lh: 'G2 A2 B2 C3 D3:2 D3 C3 B2 A2 G2:2',
        rf: '1 2 3 4 5 5 4 3 2 1',
        lf: '5 4 3 2 1 1 2 3 4 5',
        d: 'Les deux mains en position de Sol.',
      }),
      S('oldmac', 'right'),
      S('oldmac', 'both'),
    ],
  ],
  [
    'Les accords',
    'Jouer plusieurs notes en même temps.',
    [
      Th('chords'),
      PL('Accords Do, Fa, Sol', 'C3+E3+G3:4 C3+F3+A3:4 B2+D3+G3:4 C3+E3+G3:4', {
        d: 'Ces 3 accords suffisent pour accompagner des centaines de chansons.',
      }),
      P('Accord et mélodie', 'E4 D4 C4:2 F4:2 C4:2 D4 E4 F4 D4 C4:4', {
        hands: 'both',
        lh: 'C3+E3+G3:4 C3+F3+A3:4 B2+D3+G3:4 C3+E3+G3:4',
        d: "Pose l'accord, garde-le, et joue la mélodie par-dessus.",
      }),
      PL('Accords en Sol : Sol, Do, Ré', 'G2+B2+D3:4 G2+C3+E3:4 F#2+A2+D3:4 G2+B2+D3:4', {
        d: 'Les 3 accords principaux de Sol, sans bouger la main.',
      }),
      S('jingle', 'both'),
    ],
  ],
  [
    'Accompagnements',
    "Les grands styles d'accompagnement.",
    [
      PL("Basse d'Alberti", ALB, {
        lf: ALBF,
        d: "L'accord note par note : bas, haut, milieu, haut. Mozart l'utilisait partout.",
      }),
      P('Alberti et mélodie', 'E4:4 F4:4 D4:4 E4:2 C4:2', {
        hands: 'both',
        lh: ALB,
        lf: ALBF,
        d: 'Notes longues à droite, la gauche tourne.',
      }),
      PL('Basse et accord', 'C3 E3+G3 G2 E3+G3 F2 F3+A3 C3 F3+A3 G2 F3+B3 D3 F3+B3 C3:2 E3+G3:2', {
        d: "Une basse, puis l'accord : l'accompagnement « pompe » de la musique populaire.",
      }),
      PL('La valse', 'C3 E3+G3 E3+G3 G2 F3+B3 F3+B3 G2 F3+B3 F3+B3 C3 E3+G3 E3+G3', {
        d: 'Une basse et deux accords : 1-2-3, 1-2-3.',
      }),
      S('amazing', 'both'),
      S('birthday', 'both'),
    ],
  ],
  [
    'Gammes et passage du pouce',
    'Sortir de la position de 5 notes.',
    [
      Th('scale'),
      Th('alter'),
      P('Gamme de Do, main droite', scl('C4'), {
        hands: 'right',
        rf: FRH,
        d: 'Après le Mi, le pouce passe sous la main pour jouer le Fa.',
      }),
      PL('Gamme de Do, main gauche', scl('C3'), {
        lf: FLH,
        d: 'En montant, le majeur passe par-dessus le pouce.',
      }),
      P('Gamme de Do, mains ensemble', scl('C4'), {
        hands: 'both',
        lh: scl('C3'),
        rf: FRH,
        lf: FLH,
        d: 'Les passages de pouce ne tombent pas en même temps : va lentement.',
      }),
      P('Gamme de Sol, main droite', scl('G4'), {
        hands: 'right',
        rf: FRH,
        d: 'Même doigté que Do. Le Fa devient Fa♯.',
      }),
      PL('Gamme de Sol, main gauche', scl('G2'), {
        lf: FLH,
        d: 'Même doigté que Do à la main gauche.',
      }),
      P('Gamme en mouvement contraire', scl('C4'), {
        hands: 'both',
        lh: 'C4 B3 A3 G3 F3 E3 D3 C3:2 D3 E3 F3 G3 A3 B3 C4:2',
        rf: FRH,
        lf: '1 2 3 1 2 3 4 5 4 3 2 1 3 2 1',
        d: "Les mains partent du même Do et s'écartent : les pouces passent en même temps, c'est plus facile que les mains parallèles.",
      }),
      P(
        'Gamme chromatique',
        'C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5:2 B4 A#4 A4 G#4 G4 F#4 F4 E4 D#4 D4 C#4 C4:2',
        {
          hands: 'right',
          rf: '1 3 1 3 1 2 3 1 3 1 3 1 2 1 3 1 3 1 3 2 1 3 1 3 1',
          d: 'Toutes les touches. Le 3 sur les touches noires, le pouce sur les blanches, et le 2 sur Fa et Do.',
        }
      ),
    ],
  ],
  [
    'Arpèges et extension',
    "Ouvrir la main sur toute l'octave.",
    [
      P('Arpèges de Do et Fa', 'C4 E4 G4 C5 G4 E4 C4:2 F4 A4 C5 F5 C5 A4 F4:2', {
        hands: 'both',
        lh: 'C3 E3 G3 C4 G3 E3 C3:2 F2 A2 C3 F3 C3 A2 F2:2',
        rf: '1 2 3 5 3 2 1 1 2 3 5 3 2 1',
        lf: '5 4 2 1 2 4 5 5 4 2 1 2 4 5',
        d: "L'accord déplié. Ouvre bien les doigts.",
      }),
      P('Arpège de Sol', 'G4 B4 D5 G5 D5 B4 G4:2', {
        hands: 'both',
        lh: 'G2 B2 D3 G3 D3 B2 G2:2',
        rf: '1 2 3 5 3 2 1',
        lf: '5 4 2 1 2 4 5',
        d: "Même geste sur l'accord de Sol.",
      }),
      S('green', 'both'),
      S('canon', 'both'),
    ],
  ],
  [
    'Le mode mineur',
    'La couleur sombre de la musique.',
    [
      Th('minor'),
      P('Gamme de La mineur, main droite', scl('A4', NMIN), {
        hands: 'right',
        rf: FRH,
        d: 'Les touches blanches, mais en partant de La.',
      }),
      PL('Gamme de La mineur, main gauche', scl('A2', NMIN), {
        lf: FLH,
        d: 'Même doigté que la gamme de Do.',
      }),
      PL('La m, Ré m, Mi', 'A2+C3+E3:4 A2+D3+F3:4 G#2+B2+E3:4 A2+C3+E3:4', {
        d: 'Les accords typiques du mineur. Le Mi majeur (avec Sol♯) ramène vers La.',
      }),
      S('elise', 'right', 'La mélodie seule de La Lettre à Élise.'),
    ],
  ],
  [
    'Rythmes avancés',
    'Croches, notes pointées et syncopes.',
    [
      P(
        'Croches contre noires',
        rep('C4:.5 D4:.5 E4:.5 F4:.5 G4:.5 F4:.5 E4:.5 D4:.5', 2) + ' C4:4',
        {
          hands: 'both',
          lh: 'C3 G2 C3 G2 C3 G2 C3 G2 C3:4',
          rf: '1 2 3 4 5 4 3 2 1 2 3 4 5 4 3 2 1',
          lf: '1 5 1 5 1 5 1 5 1',
          d: 'La droite va deux fois plus vite que la gauche.',
        }
      ),
      P('Le rythme pointé', 'C4:1.5 D4:.5 E4:1.5 F4:.5 G4:2 G4:2 E4:1.5 D4:.5 C4:2 C4:4', {
        hands: 'both',
        lh: 'C3:4 C3:4 G2:4 C3:4',
        lf: '1 1 5 1',
        d: 'Une note longue, une très courte : ça sautille.',
      }),
      P('La syncope', 'C4 D4:2 E4 E4 F4:2 G4 G4:.5 E4 C4:.5 D4:2 C4:4', {
        hands: 'both',
        lh: 'C3:4 C3:4 G2:4 C3:4',
        lf: '1 1 5 1',
        d: 'La note longue tombe entre les temps : garde la main gauche bien régulière.',
      }),
      S('saints', 'both'),
      S('susanna', 'both'),
    ],
  ],
  [
    'Nouvelles tonalités',
    'Jouer avec des dièses et des bémols.',
    [
      Th('keysig'),
      P('Gamme de Ré, main droite', scl('D4'), {
        hands: 'right',
        rf: FRH,
        d: 'Deux dièses : Fa♯ et Do♯.',
      }),
      P('Gamme de Fa, main droite', scl('F4'), {
        hands: 'right',
        rf: FRHF,
        d: "Un bémol : Si♭ (affiché La♯, c'est la même touche). Le pouce passe après le 4e doigt.",
      }),
      S('douce', 'both'),
      S('auld', 'both'),
    ],
  ],
  [
    'Indépendance des mains',
    'Chaque main a son propre rôle.',
    [
      Th('tempo'),
      P('Mélodie à gauche, accords à droite', 'C4+E4+G4:4 C4+F4+A4:4 B3+D4+G4:4 C4+E4+G4:4', {
        hands: 'both',
        lh: 'C3 D3 E3 G3 F3 E3 D3 C3 B2 C3 D3 G2 C3:4',
        d: "Les rôles s'inversent : la main gauche chante, la droite accompagne.",
      }),
      P('Main gauche rapide', 'G4:2 E4:2 A4:2 F4:2 G4:2 F4:2 E4:4', {
        hands: 'both',
        lh: ALB,
        lf: ALBF,
        d: 'Notes lentes à droite contre croches régulières à gauche.',
      }),
      S('yankee', 'both'),
    ],
  ],
  [
    'Le répertoire',
    'Les grands morceaux du parcours.',
    [
      S('minuet', 'both', "Un classique de l'apprentissage du piano : 32 mesures, deux mains."),
      S('elise', 'both'),
      S('ent', 'both'),
      S('joie2', 'both', "La mélodie de Beethoven sur une basse d'Alberti."),
      S('green2', 'both', 'Main gauche en arpèges à 3 temps.'),
      S(
        'bach',
        'both',
        'Le grand classique de Bach : apprends-le section par section avec « Apprendre pas à pas ».'
      ),
    ],
  ],
]);

/* ===== Guitare ===== */
const C_GUI = course('gui', [
  [
    'Découvrir la guitare',
    'Les cordes et les premières notes.',
    [
      Th('notes'),
      Th('tab'),
      P('Les cordes à vide', 'E4:2 B3:2 G3:2 D3:2 A2:2 E2:2 A2:2 D3:2 G3:2 B3:2 E4:4', {
        fix: 1,
        d: 'Les 6 cordes sans appuyer, de la plus fine (Mi aigu) à la plus grosse (Mi grave).',
      }),
      P('Mi, Fa, Sol sur la corde aiguë', 'E4 F4 G4:2 G4 F4 E4:2 E4 G4 F4 E4 E4:4', {
        fix: 1,
        d: "Case 1 avec l'index, case 3 avec l'annulaire. Appuie juste derrière la frette.",
      }),
      P('La corde de Si', 'B3 C4 D4:2 D4 C4 B3:2 B3 D4 C4 B3 B3:4', {
        fix: 1,
        d: 'Même geste sur la 2e corde.',
      }),
      S('hot'),
    ],
  ],
  [
    'Premières mélodies',
    'Des airs sur les cordes aiguës.',
    [
      P('Deux cordes', 'B3 C4 D4 E4 F4 G4:2 G4 F4 E4 D4 C4 B3:2', {
        fix: 1,
        d: "Passe d'une corde à l'autre sans regarder la main droite.",
      }),
      P('La corde de Sol', 'G3 A3 B3 C4 D4:2 D4 C4 B3 A3 G3:2', {
        fix: 1,
        d: 'Sol à vide, La case 2 avec le majeur.',
      }),
      S('mary'),
      S('lune'),
      S('maman'),
    ],
  ],
  [
    'Lire et compter',
    'La portée et le rythme.',
    [Th('staff'), Th('rhythm'), S('jacques'), S('row'), S('london')],
  ],
  [
    'La première position',
    'Toutes les notes des premières cases.',
    [
      P('Gamme de Do', 'C3 D3 E3 F3 G3 A3 B3 C4:2 C4 B3 A3 G3 F3 E3 D3 C3:2', {
        fix: 1,
        d: 'Doigt = numéro de case : case 1 index, case 2 majeur, case 3 annulaire.',
      }),
      P('Corde de Ré : Ré, Mi, Fa', 'D3 E3 F3:2 F3 E3 D3:2 D3 F3 E3 D3 D3:4', {
        fix: 1,
        d: 'Ré à vide, Mi case 2, Fa case 3.',
      }),
      P('Corde de La : La, Si, Do', 'A2 B2 C3:2 C3 B2 A2:2 A2 C3 B2 A2 A2:4', {
        fix: 1,
        d: 'La à vide, Si case 2, Do case 3.',
      }),
      P('Les basses', 'E2 F2 G2:2 A2 B2 C3:2 C3 B2 A2 G2 F2:2 E2:4', {
        fix: 1,
        d: 'Les grosses cordes : ce sont elles qui feront les basses.',
      }),
      S('joie'),
      S('petitjean'),
    ],
  ],
  [
    'Premiers accords',
    'Les deux accords les plus faciles.',
    [
      Th('chords'),
      P('Accord de Mi mineur', chs(EM, EM, EM, EM), {
        fix: 1,
        poly: 1,
        d: "Majeur case 2 corde La, annulaire case 2 corde Ré. Gratte les 6 cordes. À l'écran, touche chaque rond bleu.",
      }),
      P('Accord de La mineur', chs(AM, AM, AM, AM), {
        fix: 1,
        poly: 1,
        d: 'Index case 1 corde Si, majeur et annulaire case 2. Ne gratte pas le Mi grave.',
      }),
      P('Mi mineur et La mineur', chs(EM, AM, EM, AM), {
        fix: 1,
        poly: 1,
        d: "Même dessin de main, décalé d'une corde.",
      }),
    ],
  ],
  [
    'Accords majeurs',
    'Do, Sol et Ré.',
    [
      P('Accord de Do', chs(CM, CM, CM, CM), {
        fix: 1,
        poly: 1,
        d: 'Annulaire case 3 corde La, majeur case 2 corde Ré, index case 1 corde Si.',
      }),
      P('Accord de Sol', chs(GM, GM, GM, GM), {
        fix: 1,
        poly: 1,
        d: 'Majeur case 3 Mi grave, index case 2 corde La, annulaire case 3 Mi aigu.',
      }),
      P('Accord de Ré', chs(DM, DM, DM, DM), {
        fix: 1,
        poly: 1,
        d: 'Un petit triangle sur les 3 cordes aiguës. Ne gratte que 4 cordes.',
      }),
      P('Do et Sol', chs(CM, GM, CM, GM), {
        fix: 1,
        poly: 1,
        d: 'Prépare les doigts pendant le dernier temps.',
      }),
    ],
  ],
  [
    "Changer d'accord",
    "Enchaîner sans s'arrêter.",
    [
      P('Les 4 accords de la pop', chs(GM, DM, EM, CM, GM, DM, EM, CM), {
        fix: 1,
        poly: 1,
        d: 'Sol, Ré, Mi mineur, Do : des centaines de chansons utilisent ces 4 accords.',
      }),
      P('Accord de Ré mineur', chs(DMI, DMI, DMI, DMI), {
        fix: 1,
        poly: 1,
        d: 'Index case 1 Mi aigu, majeur case 2 corde de Sol, annulaire case 3 corde de Si. Ne gratte que 4 cordes.',
      }),
      P('Accord de Mi majeur', chs(EMA, EMA, EMA, EMA), {
        fix: 1,
        poly: 1,
        d: "Comme Mi mineur, plus l'index case 1 corde de Sol.",
      }),
      P('Petit accord de Fa', chs(FM, FM, FM, FM), {
        fix: 1,
        poly: 1,
        d: 'Index couché sur les 2 cordes aiguës case 1, majeur case 2 corde de Sol, annulaire case 3 corde de Ré. Ne gratte que 4 cordes.',
      }),
      P('La m, Ré m, Mi', chs(AM, DMI, EMA, AM), {
        fix: 1,
        poly: 1,
        d: "L'enchaînement typique du mineur.",
      }),
    ],
  ],
  [
    'Rythmes de grattage',
    'Faire sonner les accords en rythme.',
    [
      P(
        'Basse puis accord',
        'C3:2 E3+G3+C4+E4:2 G2:2 B2+D3+G3+B3+G4:2 C3:2 E3+G3+C4+E4:2 G2:2 B2+D3+G3+B3+G4:2',
        {
          fix: 1,
          poly: 1,
          d: "La basse seule, puis le reste de l'accord : le rythme de base de la folk.",
        }
      ),
      P(
        'La valse',
        'C3 E3+G3+C4+E4 E3+G3+C4+E4 G2 D3+G3+B3 D3+G3+B3 C3 E3+G3+C4+E4 E3+G3+C4+E4 C3:3',
        { fix: 1, poly: 1, d: 'Basse, accord, accord : 1-2-3.' }
      ),
      P(
        'Grattage régulier',
        [CM, CM, CM, CM, GM, GM, GM, GM, AM, AM, AM, AM, EM, EM, EM, EM].join(' '),
        { fix: 1, poly: 1, d: 'Un coup par temps, bien régulier.' }
      ),
      S('birthday'),
      S('amazing'),
    ],
  ],
  [
    'Arpèges',
    'Jouer les accords note par note.',
    [
      P('Arpège de Do', rep('C3:.5 E3:.5 G3:.5 C4:.5 E4:.5 C4:.5 G3:.5 E3:.5', 2) + ' C3:4', {
        fix: 1,
        d: "Garde l'accord posé et joue les cordes une par une.",
      }),
      P(
        'Arpège de La mineur',
        rep('A2:.5 E3:.5 A3:.5 C4:.5 E4:.5 C4:.5 A3:.5 E3:.5', 2) + ' A2:4',
        { fix: 1, d: 'Laisse sonner les cordes.' }
      ),
      P('Arpège de Sol', rep('G2:.5 B2:.5 D3:.5 G3:.5 B3:.5 G3:.5 D3:.5 B2:.5', 2) + ' G2:4', {
        fix: 1,
        d: 'Le pouce joue la basse, les autres doigts les cordes aiguës.',
      }),
      P(
        'Arpège de Mi mineur',
        rep('E2:.5 B2:.5 E3:.5 G3:.5 B3:.5 G3:.5 E3:.5 B2:.5', 2) + ' E2:4',
        { fix: 1, d: 'Un arpège très utilisé dans les ballades.' }
      ),
      S('green'),
    ],
  ],
  [
    'Accompagner une chanson',
    'Les accords des morceaux de la playlist.',
    [
      P(
        'Accords de Joyeux anniversaire',
        chs(CM + ':3', GM + ':3', GM + ':3', CM + ':3', CM + ':3', FM + ':3', GM + ':3', CM + ':3'),
        { fix: 1, poly: 1, d: 'Un accord par mesure de 3 temps. Chante la mélodie en même temps.' }
      ),
      P(
        'Accords de When the Saints',
        chs(CM, CM, CM, CM, CM, CM, CM, GM, CM, CM, CM, FM, CM, CM, GM, CM),
        { fix: 1, poly: 1, d: 'Do presque tout le temps, Sol et Fa aux bons moments.' }
      ),
      P('Accords de Jingle Bells', chs(CM, CM, CM, CM, FM, CM, GM, GM), {
        fix: 1,
        poly: 1,
        d: 'Le refrain : Do, Fa, Sol.',
      }),
      S('jingle'),
    ],
  ],
  [
    'Le mode mineur',
    'Gammes et accords mineurs.',
    [
      Th('minor'),
      P('Gamme de La mineur', scl('A2', NMIN), {
        fix: 1,
        d: 'Sur les cordes de La, Ré et Sol, en première position.',
      }),
      P('La m, Mi m, Ré m', chs(AM, EM, DMI, AM), {
        fix: 1,
        poly: 1,
        d: "Trois accords mineurs qui s'enchaînent bien.",
      }),
      S('elise'),
    ],
  ],
  [
    'Les gammes',
    'Gammes majeures et mineures.',
    [
      Th('scale'),
      Th('alter'),
      P('Gamme de Sol', 'G2 A2 B2 C3 D3 E3 F#3 G3:2 G3 F#3 E3 D3 C3 B2 A2 G2:2', {
        fix: 1,
        d: 'Le Fa♯ est case 4 sur la corde de Ré : auriculaire.',
      }),
      P('Gamme de Ré', scl('D3'), { fix: 1, d: 'Deux dièses : Fa♯ et Do♯.' }),
      P('Gamme de Mi mineur', scl('E2', NMIN), {
        fix: 1,
        d: 'Elle part de la corde la plus grave.',
      }),
    ],
  ],
  [
    'Accords avancés',
    'Septièmes, barré et power chords.',
    [
      P('Accord de Sol 7', chs(G7, G7, G7, G7), {
        fix: 1,
        poly: 1,
        d: "Comme Sol, mais l'index case 1 sur le Mi aigu.",
      }),
      P('Do, Fa, Sol 7, Do', chs(CM, FM, G7, CM), {
        fix: 1,
        poly: 1,
        d: 'Le Sol 7 donne envie de revenir au Do.',
      }),
      P('Accord de La majeur', chs(AMA, AMA, AMA, AMA), {
        fix: 1,
        poly: 1,
        d: 'Trois doigts serrés case 2 sur les cordes Ré, Sol et Si.',
      }),
      P('Blues en La', chs(AMA, AMA, AMA, AMA, DM, DM, AMA, AMA, EMA, DM, AMA, EMA), {
        fix: 1,
        poly: 1,
        d: 'La grille de blues à 12 mesures : La, Ré, Mi.',
      }),
      P(
        'Power chords',
        chs('E2+B2:2', 'E2+B2:2', 'A2+E3:2', 'A2+E3:2', 'G2+D3:2', 'G2+D3:2', 'A2+E3:2', 'E2+B2:2'),
        {
          fix: 1,
          poly: 1,
          d: 'Deux notes seulement, la base et sa quinte : le son du rock. Étouffe les autres cordes.',
        }
      ),
      P(
        'Le Fa barré',
        'F2+C3+F3+A3+C4+F4:4 F2+C3+F3+A3+C4+F4:4 C3+E3+G3+C4+E4:4 F2+C3+F3+A3+C4+F4:4',
        {
          fix: 1,
          poly: 1,
          d: "L'index couché sur les 6 cordes case 1, majeur case 2 corde de Sol, annulaire et auriculaire case 3. Le grand cap de tout guitariste : sois patient.",
        }
      ),
    ],
  ],
  [
    'Mélodies avancées',
    'Des airs plus longs et plus rythmés.',
    [Th('keysig'), S('susanna'), S('saints'), S('auld'), S('douce')],
  ],
  [
    'Le répertoire',
    'Les grands morceaux.',
    [Th('tempo'), S('minuet'), S('canon'), S('ent'), S('yankee')],
  ],
]);

/* ===== Violon ===== */
const C_VIO = course('vio', [
  [
    'Découvrir le violon',
    'Les cordes à vide et le premier doigt.',
    [
      Th('notes'),
      Th('vio'),
      P('Les cordes à vide', 'G3:2 D4:2 A4:2 E5:2 A4:2 D4:2 G3:4', {
        fix: 1,
        d: 'Sol, Ré, La, Mi sans doigt. Archet droit, parallèle au chevalet.',
      }),
      P('Le premier doigt', 'A4 B4 A4:2 B4 A4 B4:2 A4 A4 B4 B4 A4:4', {
        fix: 1,
        d: "Sur la corde de La, l'index joue Si.",
      }),
      S('hot'),
    ],
  ],
  [
    'Doigts 1, 2, 3',
    'Trois doigts sur la corde de La.',
    [
      P('Doigts 1, 2, 3 sur La', 'A4 B4 C#5 D5:2 D5 C#5 B4 A4:2 A4 C#5 B4 D5 A4:4', {
        fix: 1,
        d: "Majeur collé contre l'annulaire pour Do♯ et Ré.",
      }),
      S('mary'),
      S('lune'),
    ],
  ],
  [
    'La corde de Ré',
    'Même dessin de main sur une autre corde.',
    [
      P('La corde de Ré', 'D4 E4 F#4 G4 A4:2 A4 G4 F#4 E4 D4:2', {
        fix: 1,
        d: 'Le La final se joue à vide sur la corde voisine.',
      }),
      P('Gamme de Ré', scl('D4'), { fix: 1, d: 'La gamme la plus naturelle du violon.' }),
      P('Changer de corde', 'D4 A4 D4 A4 A4 E5 A4 E5 D4:4', {
        fix: 1,
        d: 'Lève ou baisse le coude pour changer de corde.',
      }),
      S('maman'),
    ],
  ],
  [
    'Lire et compter',
    'La portée et le rythme.',
    [Th('staff'), Th('rhythm'), S('jacques'), S('row'), S('london')],
  ],
  [
    "L'archet",
    "Longueur et vitesse d'archet.",
    [
      P('Longues et courtes', 'A4:4 A4:2 A4:2 A4 A4 A4 A4 A4:4', {
        fix: 1,
        d: "Tout l'archet pour 4 temps, la moitié pour 2 temps.",
      }),
      P('Les croches', 'A4:.5 A4:.5 B4:.5 B4:.5 C#5:.5 C#5:.5 D5 D5:.5 C#5:.5 B4 A4:2', {
        fix: 1,
        d: "Petits mouvements au milieu de l'archet.",
      }),
      P(
        'Notes répétées',
        'A4:.5 A4:.5 A4:.5 A4:.5 E5:.5 E5:.5 E5:.5 E5:.5 D5:.5 D5:.5 D5:.5 D5:.5 A4:2',
        { fix: 1, d: 'Archet souple, poignet détendu.' }
      ),
      S('petitjean'),
    ],
  ],
  [
    'Mélodies en Ré',
    'Des airs connus en première position.',
    [S('joie'), S('jingle'), S('birthday')],
  ],
  [
    'La corde de Mi',
    'La corde la plus aiguë.',
    [
      P('La corde de Mi', 'E5 F#5 G#5 A5:2 A5 G#5 F#5 E5:2', {
        fix: 1,
        d: 'Même doigté que sur la corde de La.',
      }),
      P('Gamme de La', scl('A4'), { fix: 1, d: 'Sur les cordes de La et de Mi.' }),
      S('oldmac'),
    ],
  ],
  [
    'La corde de Sol',
    'La corde la plus grave.',
    [
      P('La corde de Sol', 'G3 A3 B3 C4 D4:2 D4 C4 B3 A3 G3:2', {
        fix: 1,
        d: 'Le Do est collé au Si.',
      }),
      P('Gamme de Sol', scl('G3'), { fix: 1, d: 'Sur les cordes de Sol et de Ré.' }),
      P('Croisements de cordes', 'G3 D4 A4 E5 A4 D4 G3:2', {
        fix: 1,
        d: 'Les 4 cordes à la suite : le bras suit, comme un escalier.',
      }),
      S('amazing'),
    ],
  ],
  [
    'Les gammes',
    'Gammes sur une et deux octaves.',
    [
      Th('scale'),
      P('Gamme de Do', scl('C4'), {
        fix: 1,
        d: 'Le Do de départ se joue au 3e doigt sur la corde de Sol.',
      }),
      P('Gamme de Sol sur 2 octaves', scl('G3', MAJ, 2), {
        fix: 1,
        d: 'Toute la première position, du Sol grave au Sol aigu.',
      }),
    ],
  ],
  [
    'Le mode mineur',
    'Les couleurs sombres du violon.',
    [
      Th('minor'),
      P('Gamme de La mineur', scl('A4', NMIN), {
        fix: 1,
        d: 'Le Do et le Fa sont naturels : doigts 2 bas.',
      }),
      P('Gamme de Ré mineur', scl('D4', NMIN), { fix: 1, d: 'Fa naturel et Si♭ (affiché La♯).' }),
      S('green'),
    ],
  ],
  [
    'Rythmes avancés',
    'Notes pointées et syncopes.',
    [
      P('Le rythme pointé', 'D4:1.5 E4:.5 F#4:1.5 G4:.5 A4:2 A4:2 F#4:1.5 E4:.5 D4:2 D4:4', {
        fix: 1,
        d: "Long-court : beaucoup d'archet, puis très peu.",
      }),
      P('La syncope', 'D4 E4:2 F#4 F#4 G4:2 A4 A4:.5 F#4 D4:.5 E4:2 D4:4', {
        fix: 1,
        d: 'La note longue tombe entre les temps.',
      }),
      S('saints'),
      S('susanna'),
    ],
  ],
  [
    'Tonalités',
    'Dièses et bémols.',
    [
      Th('alter'),
      Th('keysig'),
      P('Gamme de Fa', scl('F4'), { fix: 1, d: 'Un bémol : Si♭, affiché La♯.' }),
      S('yankee'),
      S('auld'),
    ],
  ],
  [
    'Intervalles et justesse',
    'Entendre et placer les notes justes.',
    [
      Th('intervals'),
      P('Les tierces', 'D4 F#4 E4 G4 F#4 A4 G4 B4 A4 C#5 B4 D5 A4:2', {
        fix: 1,
        d: 'Saute une note à chaque fois : écoute la justesse.',
      }),
      P('Les quintes', 'G3 D4 D4 A4 A4 E5 A4 D4 G3:2', {
        fix: 1,
        d: 'Les cordes à vide sont accordées en quintes.',
      }),
      P('Les octaves', 'G3 G4 D4 D5 A4 A5 G3:2', {
        fix: 1,
        d: 'La même note, une octave plus haut.',
      }),
      P('Doubles cordes à vide', 'G3+D4:2 D4+A4:2 A4+E5:2 D4+A4:2 G3+D4:4', {
        fix: 1,
        poly: 1,
        d: "L'archet appuie sur deux cordes à la fois, bien à plat entre les deux.",
      }),
      P('Doubles cordes avec un doigt', 'D4+A4:2 D4+B4:2 D4+C#5:2 D4+D5:2 D4+A4:4', {
        fix: 1,
        poly: 1,
        d: 'La corde de Ré sonne à vide pendant que les doigts montent sur la corde de La : écoute la justesse de chaque intervalle.',
      }),
    ],
  ],
  ['Mélodies lyriques', 'Faire chanter le violon.', [Th('tempo'), S('douce'), S('canon')]],
  ['Le répertoire', 'Les grands morceaux.', [S('minuet'), S('elise'), S('ent')]],
]);

/* ===== Saxophone (exercices en notes écrites : wr) ===== */
const C_SAX = course('sax', [
  [
    'Premiers sons',
    'Souffler et jouer les premières notes.',
    [
      Th('notes'),
      Th('sax'),
      P('Le Si', 'B4:4 B4:4 B4:2 B4:2 B4:4', {
        fix: 1,
        wr: 1,
        d: 'Index gauche seulement. Souffle longtemps, avec le ventre.',
      }),
      P('Si, La, Sol', 'B4:2 A4:2 G4:4 G4 A4 B4:2 B4 A4 G4:2', {
        fix: 1,
        wr: 1,
        d: "Les 3 doigts de la main gauche, l'un après l'autre.",
      }),
      P(
        'Petits pains chauds en Sol',
        'B4 A4 G4:2 B4 A4 G4:2 G4:.5 G4:.5 G4:.5 G4:.5 A4:.5 A4:.5 A4:.5 A4:.5 B4 A4 G4:2',
        { fix: 1, wr: 1, d: 'Ton premier morceau, avec Si, La et Sol.' }
      ),
    ],
  ],
  [
    'La main gauche',
    'Toutes les notes de la main gauche.',
    [
      P('Le Do', 'B4 C5 B4 A4 G4:2 A4 B4 C5:2 B4:2 G4:4', {
        fix: 1,
        wr: 1,
        d: 'Le Do se joue avec le majeur gauche seul.',
      }),
      P('Au clair de la lune en Sol', 'G4 G4 G4 A4 B4:2 A4:2 G4 B4 A4 A4 G4:4', {
        fix: 1,
        wr: 1,
        d: 'Un air connu avec Sol, La et Si.',
      }),
      P('Do, Si, La, Sol', 'C5 B4 A4 G4 G4 A4 B4 C5 C5 B4 A4 B4 G4:4', {
        fix: 1,
        wr: 1,
        d: 'Descendre et remonter sans couper le souffle.',
      }),
    ],
  ],
  [
    'La main droite',
    'Descendre dans les notes du milieu.',
    [
      P('Fa, Mi et Ré', 'G4 F4 E4:2 E4 F4 G4:2 G4 E4 F4 D4 E4:4', {
        fix: 1,
        wr: 1,
        d: 'Main gauche fermée, puis les doigts de la main droite.',
      }),
      P('Gamme de Do', scl('C4'), { fix: 1, wr: 1, d: "Le Do grave demande l'auriculaire droit." }),
      S('mary'),
      S('jacques'),
    ],
  ],
  [
    'Lire et compter',
    'La portée et le rythme.',
    [Th('staff'), Th('rhythm'), S('row'), S('london'), S('petitjean')],
  ],
  [
    'Souffle et son',
    'Tenir les notes et les lier.',
    [
      P('Notes longues', 'G4:4 F4:4 E4:4 D4:4 C4:4', {
        fix: 1,
        wr: 1,
        d: 'Le son doit rester stable du début à la fin.',
      }),
      P('Notes liées', 'C4:2 D4:2 E4:2 F4:2 G4:4 F4:2 E4:2 D4:2 C4:4', {
        fix: 1,
        wr: 1,
        d: 'Un seul souffle, seuls les doigts bougent.',
      }),
      S('joie'),
      S('oldmac'),
    ],
  ],
  [
    'Le grave',
    'Les notes les plus basses.',
    [
      P('Le Do grave', 'C4:2 D4:2 C4:2 E4:2 C4:4', {
        fix: 1,
        wr: 1,
        d: 'Souffle plus large, mâchoire détendue.',
      }),
      P('Le Mi bémol grave', 'D4 Eb4 D4 Eb4 F4:2 Eb4:2 D4:4', {
        fix: 1,
        wr: 1,
        d: 'La petite clé de Mi♭ au petit doigt droit.',
      }),
      P('Le Do dièse grave', 'C4 C#4 D4 C#4 C4:4', {
        fix: 1,
        wr: 1,
        d: 'La clé de Do♯ au petit doigt gauche.',
      }),
      S('hot'),
    ],
  ],
  [
    "La clé d'octave",
    "Monter dans l'aigu.",
    [
      P("La clé d'octave", 'D4:2 D5:2 E4:2 E5:2 F4:2 F5:2 G4:2 G5:2', {
        fix: 1,
        wr: 1,
        d: "Même doigté, plus le pouce gauche sur la clé d'octave.",
      }),
      P(
        'Marie avait un mouton (aigu)',
        'B4 A4 G4 A4 B4 B4 B4:2 A4 A4 A4:2 B4 D5 D5:2 B4 A4 G4 A4 B4 B4 B4 B4 A4 A4 B4 A4 G4:4',
        { fix: 1, wr: 1, d: "Le Ré aigu avec la clé d'octave." }
      ),
      P('Gamme de Sol', 'G4 A4 B4 C5 D5 E5 F#5 G5:2 G5 F#5 E5 D5 C5 B4 A4 G4:2', {
        fix: 1,
        wr: 1,
        d: 'Le Fa♯ avec le majeur droit seul.',
      }),
      S('jingle'),
    ],
  ],
  [
    'Articulation et rythme',
    'Coups de langue et rythmes.',
    [
      P(
        'Croches détachées',
        'G4:.5 G4:.5 A4:.5 A4:.5 B4:.5 B4:.5 C5:.5 C5:.5 D5:.5 D5:.5 C5:.5 C5:.5 B4:.5 B4:.5 A4:.5 A4:.5 G4:2',
        { fix: 1, wr: 1, d: 'Un petit coup de langue « tu » sur chaque note.' }
      ),
      P('Le rythme pointé', 'G4:1.5 A4:.5 B4:1.5 C5:.5 D5:2 D5:2 B4:1.5 A4:.5 G4:2 G4:4', {
        fix: 1,
        wr: 1,
        d: 'Long-court, comme un pas qui sautille.',
      }),
      S('saints'),
      S('amazing'),
      S('birthday'),
    ],
  ],
  [
    'Les dièses',
    'Fa♯, Do♯ et la gamme de Ré.',
    [
      Th('alter'),
      P('Le Fa dièse', 'E4 F#4 G4 F#4 E4:2 F#4:2 G4:4', {
        fix: 1,
        wr: 1,
        d: 'Main gauche fermée, majeur droit seul.',
      }),
      P('Gamme de Ré', scl('D4'), {
        fix: 1,
        wr: 1,
        d: 'Deux dièses : Fa♯ et Do♯ (Do♯ = toutes les clés ouvertes).',
      }),
      S('susanna'),
    ],
  ],
  [
    'Les bémols',
    'Si♭ et la gamme de Fa.',
    [
      Th('keysig'),
      P('Le Si bémol', 'A4 Bb4 A4 G4 F4:2 G4:2 A4 Bb4 C5 Bb4 A4:4', {
        fix: 1,
        wr: 1,
        d: 'Index gauche plus la petite clé « bis » juste en dessous (affiché La♯).',
      }),
      P('Gamme de Fa', scl('F4'), { fix: 1, wr: 1, d: 'Un bémol : Si♭.' }),
      S('yankee'),
      S('auld'),
    ],
  ],
  [
    'Les gammes',
    'Gammes longues et chromatique.',
    [
      Th('scale'),
      P('Gamme de Do sur 2 octaves', scl('C4', MAJ, 2), {
        fix: 1,
        wr: 1,
        d: 'Du Do grave au Do aigu : garde le même souffle.',
      }),
      P('Gamme chromatique', 'C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5:2', {
        fix: 1,
        wr: 1,
        d: 'Toutes les notes, une par une, avec les clés de côté.',
      }),
    ],
  ],
  [
    'Le mode mineur',
    'Gammes mineures.',
    [
      Th('minor'),
      P('Gamme de La mineur', scl('A4', NMIN), {
        fix: 1,
        wr: 1,
        d: 'Les mêmes notes que Do majeur, à partir de La.',
      }),
      P('Gamme de Mi mineur', scl('E4', NMIN), { fix: 1, wr: 1, d: 'Un dièse : Fa♯.' }),
      S('green'),
    ],
  ],
  [
    'Intervalles',
    'Sauts et arpèges.',
    [
      Th('intervals'),
      P('Les tierces', 'C4 E4 D4 F4 E4 G4 F4 A4 G4 B4 A4 C5 B4 D5 C5:2', {
        fix: 1,
        wr: 1,
        d: 'Une note sur deux : les doigts sautent proprement.',
      }),
      P('Arpèges', 'C4 E4 G4 C5 G4 E4 C4:2 G4 B4 D5 G5 D5 B4 G4:2', {
        fix: 1,
        wr: 1,
        d: 'Les accords de Do et de Sol, note par note.',
      }),
      S('canon'),
    ],
  ],
  ['Mélodies lyriques', 'Faire chanter le saxo.', [Th('tempo'), S('douce'), S('elise')]],
  ['Le répertoire', 'Les grands morceaux.', [S('minuet'), S('ent')]],
]);
/* ===== Cours de solfège : chaque exercice commence par une leçon ===== */
const IV = [
  [2, 'Seconde'],
  [3, 'Tierce mineure'],
  [4, 'Tierce majeure'],
  [5, 'Quarte'],
  [7, 'Quinte'],
  [9, 'Sixte'],
  [12, 'Octave'],
];
const Q_ = (t, gen, sl, o = {}) => ({ t, gen, sl, d: 'Leçon puis quiz.', ...o });
const RCELLS1 = [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [2, 2], [4], [1, 2, 1]],
  RCELLS2 = [
    [0.5, 0.5, 1, 2],
    [1, 0.5, 0.5, 2],
    [1.5, 0.5, 2],
    [2, 1.5, 0.5],
    [0.5, 0.5, 0.5, 0.5, 2],
    [1, 1, 0.5, 0.5, 1],
  ];
const C_SOLF = course('sol', [
  [
    'Lire en clé de sol',
    'Reconnaître les notes sur la portée.',
    [
      Th('notes'),
      Q_(
        'Notes sur les lignes',
        'read',
        [
          {
            h: 'Les 5 lignes',
            p: 'En clé de sol, les notes posées sur les lignes sont, de bas en haut : Mi, Sol, Si, Ré, Fa.',
            v: { n: 'E4 G4 B4 D5 F5' },
          },
          {
            h: 'Comment lire',
            p: "Repère d'abord le Sol : c'est la ligne où s'enroule la clé (2e ligne en partant du bas). Puis compte les lignes vers le haut ou vers le bas.",
            v: { n: 'G4:2 B4:2 D5:2' },
          },
        ],
        { notes: ['E4', 'G4', 'B4', 'D5', 'F5'] }
      ),
      Q_(
        'Notes dans les interlignes',
        'read',
        [
          {
            h: 'Les 4 interlignes',
            p: 'Entre les lignes, de bas en haut : Fa, La, Do, Mi.',
            v: { n: 'F4 A4 C5 E5' },
          },
          {
            h: 'Ligne, interligne, ligne…',
            p: 'Les notes montent une par une en alternant ligne et interligne : Mi (ligne), Fa (interligne), Sol (ligne), La (interligne)…',
            v: { n: 'E4 F4 G4 A4 B4 C5' },
          },
        ],
        { notes: ['F4', 'A4', 'C5', 'E5'] }
      ),
      Q_(
        'Toute la clé de sol',
        'read',
        [
          {
            h: 'Les lignes supplémentaires',
            p: 'Sous la portée, sur une petite ligne : le Do du milieu. Au-dessus : le Sol, puis le La sur une petite ligne.',
            v: { n: 'C4:2 D4:2 G5:2 A5:2' },
          },
          {
            h: 'Méthode',
            p: "Pars d'une note repère que tu connais par cœur (le Sol de la clé, le Do du milieu) et compte les marches.",
          },
        ],
        { notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'] }
      ),
    ],
  ],
  [
    'Grave et aigu',
    "Comparer deux sons : la base de l'oreille.",
    [
      Q_('Plus aigu ou plus grave ?', 'hl', [
        {
          h: 'La hauteur',
          p: "Un son aigu est haut, comme un sifflet. Un son grave est bas, comme une grosse voix. Sur un piano, l'aigu est à droite.",
          ex: [
            { l: 'Son grave', n: 'C3:2' },
            { l: 'Son aigu', n: 'C6:2' },
            { l: 'La 2e est plus aiguë', n: 'C4 G4' },
            { l: 'La 2e est plus grave', n: 'G4 C4' },
          ],
        },
      ]),
      Q_('Pareil ou différent ?', 'same', [
        {
          h: 'Écouter finement',
          p: 'Deux notes très proches peuvent sembler pareilles. Écoute bien la deuxième : est-elle exactement au même endroit ?',
          ex: [
            { l: 'Pareil', n: 'A4 A4' },
            { l: 'Différent (très proche)', n: 'A4 A#4' },
            { l: 'Différent', n: 'A4 B4' },
          ],
        },
      ]),
      Q_('Ça monte ou ça descend ?', 'contour', [
        {
          h: "Le dessin d'une mélodie",
          p: 'Une mélodie dessine une ligne : elle monte, descend, ou les deux. Imagine ta main qui suit les notes.',
          ex: [
            { l: 'Ça monte', n: 'C4 E4 G4' },
            { l: 'Ça descend', n: 'G4 E4 C4' },
            { l: 'Monte puis descend', n: 'C4 G4 D4' },
            { l: 'Descend puis monte', n: 'G4 C4 E4' },
          ],
        },
      ]),
    ],
  ],
  [
    'Les durées',
    'Figures de notes, silences et temps.',
    [
      Th('rhythm'),
      Q_('Les figures de notes', 'sym', [
        {
          h: 'Reconnaître une figure',
          p: 'Ronde : tête vide, sans hampe (4 temps). Blanche : tête vide avec hampe (2 temps). Noire : tête pleine avec hampe (1 temps). Croche : noire avec un crochet (½ temps).',
          v: { n: 'B4:4 B4:2 B4 B4:.5' },
        },
        {
          h: 'Le point',
          p: 'Un point à droite de la tête ajoute la moitié : la blanche pointée dure 3 temps.',
          v: { n: 'B4:3' },
        },
      ]),
      Th('rests'),
      Q_('Compter les temps', 'beats', [
        {
          h: 'Additionner',
          p: 'Additionne : ronde 4, blanche pointée 3, blanche 2, noire 1, croche ½.',
          v: { n: 'B4:2 B4 B4' },
        },
        {
          h: 'Exemple',
          p: 'Une blanche + une noire + deux croches = 2 + 1 + ½ + ½ = 4 temps, une mesure entière en 4/4.',
          v: { n: 'B4:2 B4 B4:.5 B4:.5' },
        },
      ]),
    ],
  ],
  [
    'La mesure',
    'Temps forts, chiffrages et levée.',
    [
      Th('meter'),
      Q_('2, 3 ou 4 temps ?', 'meter', [
        {
          h: 'Trouver le temps fort',
          p: "Écoute le son plus aigu et plus fort : c'est le premier temps. Compte combien de temps il y a jusqu'au suivant.",
          ex: [
            { l: 'Mesure à 2 temps', n: 'C6 G5 C6 G5 C6 G5' },
            { l: 'Mesure à 3 temps', n: 'C6 G5 G5 C6 G5 G5' },
            { l: 'Mesure à 4 temps', n: 'C6 G5 G5 G5 C6 G5 G5 G5' },
          ],
        },
      ]),
    ],
  ],
  [
    "Le rythme à l'oreille",
    'Reconnaître un rythme entendu.',
    [
      Q_(
        'Rythmes simples',
        'rhythmear',
        [
          {
            h: 'Écouter la durée',
            p: 'Écoute combien de temps chaque note dure. Les blanches sonnent deux fois plus longtemps que les noires.',
            ex: [
              { l: '4 noires', n: 'C5 C5 C5 C5' },
              { l: 'Blanche + 2 noires', n: 'C5:2 C5 C5' },
              { l: '2 noires + blanche', n: 'C5 C5 C5:2' },
              { l: '2 blanches', n: 'C5:2 C5:2' },
            ],
          },
        ],
        { cells: RCELLS1 }
      ),
      Q_(
        'Rythmes avec croches',
        'rhythmear',
        [
          {
            h: 'Les croches',
            p: "Deux croches tiennent dans un temps. La noire pointée suivie d'une croche sautille.",
            ex: [
              { l: '2 croches + noire + blanche', n: 'C5:.5 C5:.5 C5 C5:2' },
              { l: 'Noire pointée + croche + blanche', n: 'C5:1.5 C5:.5 C5:2' },
              { l: '4 croches + blanche', n: 'C5:.5 C5:.5 C5:.5 C5:.5 C5:2' },
            ],
          },
        ],
        { cells: RCELLS2 }
      ),
    ],
  ],
  [
    'Lire en clé de fa',
    'Les notes graves.',
    [
      Th('bass'),
      Q_(
        'Clé de fa : les lignes',
        'read',
        [
          {
            h: 'Les 5 lignes',
            p: 'En clé de fa, de bas en haut : Sol, Si, Ré, Fa, La. Les deux points de la clé encadrent la ligne du Fa (4e ligne).',
            v: { n: 'G2 B2 D3 F3 A3', c: 'F' },
          },
        ],
        { clef: 'F', notes: ['G2', 'B2', 'D3', 'F3', 'A3'] }
      ),
      Q_(
        'Clé de fa : les interlignes',
        'read',
        [
          {
            h: 'Les 4 interlignes',
            p: 'Entre les lignes, de bas en haut : La, Do, Mi, Sol.',
            v: { n: 'A2 C3 E3 G3', c: 'F' },
          },
        ],
        { clef: 'F', notes: ['A2', 'C3', 'E3', 'G3'] }
      ),
      Q_(
        'Toute la clé de fa',
        'read',
        [
          {
            h: 'Les lignes supplémentaires',
            p: 'Le Do du milieu est sur la petite ligne au-dessus de la portée. Sous la portée : Fa, puis Mi sur une petite ligne.',
            v: { n: 'C4:2 F2:2 E2:2', c: 'F' },
          },
        ],
        {
          clef: 'F',
          notes: ['E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'],
        }
      ),
    ],
  ],
  [
    'Reconnaître les notes',
    'Trouver une note à partir du Do.',
    [
      Q_(
        'Do, Ré ou Mi ?',
        'noteid',
        [
          {
            h: 'Partir du Do',
            p: "L'appli joue d'abord un Do, puis la note mystère. Compare-la au Do : est-elle juste à côté (Ré) ou un peu plus loin (Mi) ?",
            ex: [
              { l: 'Do', n: 'C4:2' },
              { l: 'Do puis Ré', n: 'C4 D4:2' },
              { l: 'Do puis Mi', n: 'C4 E4:2' },
              { l: 'Do, Ré, Mi', n: 'C4 D4 E4:2' },
            ],
          },
        ],
        { set: ['C4', 'D4', 'E4'] }
      ),
      Q_(
        'De Do à Sol',
        'noteid',
        [
          {
            h: '5 notes',
            p: 'Chante dans ta tête Do-Ré-Mi-Fa-Sol en partant du Do joué, et arrête-toi quand tu retrouves la note mystère.',
            ex: [
              { l: 'Do Ré Mi Fa Sol', n: 'C4 D4 E4 F4 G4:2' },
              { l: 'Do puis Fa', n: 'C4 F4:2' },
              { l: 'Do puis Sol', n: 'C4 G4:2' },
            ],
          },
        ],
        { set: ['C4', 'D4', 'E4', 'F4', 'G4'] }
      ),
      Q_(
        'Toute la gamme',
        'noteid',
        [
          {
            h: '7 notes',
            p: 'Même méthode sur toute la gamme. Le Si est tout près du Do aigu : il donne envie de monter.',
            ex: [
              { l: 'La gamme de Do', n: 'C4 D4 E4 F4 G4 A4 B4 C5:2' },
              { l: 'Do puis La', n: 'C4 A4:2' },
              { l: 'Do puis Si', n: 'C4 B4:2' },
            ],
          },
        ],
        { set: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'] }
      ),
    ],
  ],
  [
    'Les altérations',
    'Dièses, bémols et armure.',
    [
      Th('alter'),
      Q_(
        'Lire les dièses',
        'read',
        [
          {
            h: 'Le dièse sur la portée',
            p: "Le dièse ♯ se place juste avant la note, sur la même ligne ou le même interligne. Lis d'abord la note, puis ajoute « dièse ».",
            v: { n: 'F4:2 F#4:2 C5:2 C#5:2' },
          },
        ],
        { notes: ['F#4', 'C#5', 'G#4', 'D#5', 'C#4', 'F#5'], acc: 1 }
      ),
      Th('keysig'),
    ],
  ],
  [
    'Les intervalles',
    "Mesurer l'écart entre deux notes.",
    [
      Th('intervals'),
      Q_(
        'Seconde ou tierce ?',
        'interval',
        [
          {
            h: 'Seconde et tierce',
            p: 'La seconde relie deux notes voisines (Do-Ré) : un pas. La tierce saute une note (Do-Mi) : un petit saut doux.',
            ex: [
              { l: 'Seconde', n: 'C4 D4:2' },
              { l: 'Tierce', n: 'C4 E4:2' },
              { l: 'Seconde (Frère Jacques)', n: 'C4 D4 E4 C4' },
            ],
          },
        ],
        { iv: [2, 4] }
      ),
      Q_(
        'Tierce majeure ou mineure ?',
        'interval',
        [
          {
            h: 'Deux sortes de tierces',
            p: "La tierce majeure (4 demi-tons, Do-Mi) sonne lumineuse. La tierce mineure (3 demi-tons, Do-Mi♭) sonne plus sombre. C'est elle qui fait la différence entre majeur et mineur.",
            ex: [
              { l: 'Tierce majeure', n: 'C4 E4:2' },
              { l: 'Tierce mineure', n: 'C4 D#4:2' },
              { l: 'Les deux ensemble', n: 'C4+E4:2 C4+D#4:2' },
            ],
          },
        ],
        { iv: [3, 4] }
      ),
      Q_(
        'Quarte, quinte ou octave ?',
        'interval',
        [
          {
            h: 'Les grands sauts',
            p: "La quarte sonne comme un appel (Amazing Grace). La quinte est très ouverte (Ah ! vous dirai-je). L'octave, c'est la même note plus haut.",
            ex: [
              { l: 'Quarte', n: 'C4 F4:2' },
              { l: 'Quinte', n: 'C4 G4:2' },
              { l: 'Octave', n: 'C4 C5:2' },
            ],
          },
        ],
        { iv: [5, 7, 12] }
      ),
      Q_(
        'Tous les intervalles',
        'interval',
        [
          {
            h: 'Récapitulatif',
            p: "Écoute chacun plusieurs fois avant le quiz. La sixte est un grand saut chantant, entre la quinte et l'octave.",
            ex: [
              { l: 'Seconde', n: 'C4 D4:2' },
              { l: 'Tierce mineure', n: 'C4 D#4:2' },
              { l: 'Tierce majeure', n: 'C4 E4:2' },
              { l: 'Quarte', n: 'C4 F4:2' },
              { l: 'Quinte', n: 'C4 G4:2' },
              { l: 'Sixte', n: 'C4 A4:2' },
              { l: 'Octave', n: 'C4 C5:2' },
            ],
          },
        ],
        { iv: [2, 3, 4, 5, 7, 9, 12] }
      ),
    ],
  ],
  [
    'Gammes et modes',
    'Majeur et mineur.',
    [
      Th('scale'),
      Th('minor'),
      Q_('Gamme majeure ou mineure ?', 'scaleq', [
        {
          h: 'Deux couleurs',
          p: "La gamme majeure sonne lumineuse. La mineure sonne plus sombre, surtout à la 3e note, plus basse d'un demi-ton.",
          ex: [
            { l: 'Do majeur', n: 'C4 D4 E4 F4 G4 A4 B4 C5:2' },
            { l: 'Do mineur', n: 'C4 D4 D#4 F4 G4 G#4 A#4 C5:2' },
          ],
        },
      ]),
    ],
  ],
  [
    'Les accords',
    'Entendre les accords.',
    [
      Th('chords'),
      Q_('Majeur ou mineur ?', 'chordq', [
        {
          h: "La couleur d'un accord",
          p: "Un accord majeur sonne joyeux, un accord mineur triste. Seule la note du milieu change, d'un demi-ton.",
          ex: [
            { l: 'Do majeur', n: 'C4 E4 G4 C4+E4+G4:2' },
            { l: 'Do mineur', n: 'C4 D#4 G4 C4+D#4+G4:2' },
            { l: 'La mineur', n: 'A3 C4 E4 A3+C4+E4:2' },
          ],
        },
      ]),
      Q_('Combien de notes ?', 'count', [
        {
          h: 'Compter les sons',
          p: "Quand plusieurs notes sonnent ensemble, l'oreille entend un son plus épais. Essaie de distinguer chaque note.",
          ex: [
            { l: '1 note', n: 'C4:2' },
            { l: '2 notes', n: 'C4+G4:2' },
            { l: '3 notes', n: 'C4+E4+G4:2' },
          ],
        },
      ]),
    ],
  ],
  [
    'Tempo et expression',
    'Vitesse et caractère.',
    [
      Th('tempo'),
      Q_('Plus rapide ou plus lent ?', 'speed', [
        {
          h: "Le tempo à l'oreille",
          p: 'La même mélodie peut être jouée vite ou lentement. Compare la vitesse de la 2e version à la 1re.',
          ex: [
            { l: 'Lent', n: 'C4:2 E4:2 G4:2 E4:2 C4:4' },
            { l: 'Rapide', n: 'C4:.5 E4:.5 G4:.5 E4:.5 C4' },
          ],
        },
      ]),
    ],
  ],
  [
    'Dictée musicale',
    'Retrouver une mélodie entendue.',
    [
      Q_(
        'Dictée de 3 notes',
        'dict',
        [
          {
            h: 'La méthode',
            p: '1. Repère le dessin (monte, descend). 2. Repère la première note. 3. Compte les pas entre les notes.',
            ex: [
              { l: 'Do Ré Mi', n: 'C4 D4 E4' },
              { l: 'Mi Ré Do', n: 'E4 D4 C4' },
              { l: 'Do Mi Sol', n: 'C4 E4 G4' },
            ],
          },
        ],
        { len: 3, pool: ['C4', 'D4', 'E4', 'F4', 'G4'] }
      ),
      Q_(
        'Dictée de 4 notes',
        'dict',
        [
          {
            h: 'Plus long',
            p: 'Même méthode, sur toute la gamme. Écoute plusieurs fois avant de répondre.',
            ex: [
              { l: 'Do Ré Mi Fa', n: 'C4 D4 E4 F4' },
              { l: 'Sol La Si Do', n: 'G4 A4 B4 C5' },
            ],
          },
        ],
        { len: 4, pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] }
      ),
      Q_(
        'Dictée de 5 notes',
        'dict',
        [
          {
            h: 'Le grand défi',
            p: '5 notes : concentre-toi sur les sauts. Un grand saut est souvent une tierce ou une quinte.',
            ex: [{ l: 'Do Mi Ré Fa Mi', n: 'C4 E4 D4 F4 E4' }],
          },
        ],
        { len: 5, pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] }
      ),
    ],
  ],
]);
/* ===== Parcours de chant (formation vocale) ===== */
const SV = (ref, d) =>
  S(
    ref,
    null,
    d ||
      "Chante sur « la ». Écoute d'abord la chanson, puis commence en Facile : Solo te donne chaque note."
  );
const C_CHANT = course('cha', [
  [
    'Ta voix, ton instrument',
    'Posture, souffle et premiers sons.',
    [
      Th('voix'),
      P('Tenir une note', 'G4:4 R:1 G4:4 R:1 G4:4', {
        d: 'Écoute la note, inspire par le ventre, puis chante « ou » sur la barre. Garde la ligne jaune bien droite.',
      }),
      P('Deux notes : Sol et Mi', 'G4:2 E4:2 G4:2 E4:2 G4 G4 E4:2', {
        d: "L'appel « cou-cou ». Écoute chaque note avant de la chanter.",
      }),
      Q_('Plus aigu ou plus grave ?', 'hl', [
        {
          h: 'Entendre la hauteur',
          p: "Pour chanter juste, il faut d'abord entendre si une note est plus haute ou plus basse qu'une autre.",
          ex: [
            { l: 'La 2e monte', n: 'C4 G4' },
            { l: 'La 2e descend', n: 'G4 C4' },
          ],
        },
      ]),
    ],
  ],
  [
    'Chanter juste',
    'Imiter exactement une note entendue.',
    [
      Th('justesse'),
      P('Do, Ré, Mi', 'C4:2 D4:2 E4:2 D4:2 C4:4', {
        d: 'Trois notes voisines. Monte marche par marche, sans glisser.',
      }),
      P('Mi, Ré, Do', 'E4:2 D4:2 C4:2 D4:2 E4:2 D4:2 C4:4', {
        d: 'En descendant, on a tendance à chanter trop bas : pense « haut » même en descendant.',
      }),
      Q_('Pareil ou différent ?', 'same', [
        {
          h: 'Comparer deux notes',
          p: "Écoute deux notes : sont-elles identiques ? C'est l'oreille qui guide la voix.",
          ex: [
            { l: 'Pareil', n: 'E4 E4' },
            { l: 'Différent', n: 'E4 F4' },
          ],
        },
      ]),
    ],
  ],
  [
    'Monter et descendre',
    'Les 5 premières notes, pas à pas.',
    [
      P('Do Ré Mi Fa Sol', 'C4 D4 E4 F4 G4:2 F4 E4 D4 C4:4', {
        d: 'Les 5 premières notes de la gamme, comme un escalier.',
      }),
      P("L'escalier en dents de scie", 'C4 D4 C4 E4 D4 F4 E4 G4:2 F4 E4 D4 C4:4', {
        d: 'Un pas en avant, un pas en arrière. Pense à chaque marche avant de la chanter.',
      }),
      Q_('Le dessin de la mélodie', 'contour', [
        {
          h: 'Le contour',
          p: 'Une mélodie monte, descend, ou fait les deux. Repérer son dessin aide à la retenir.',
          ex: [
            { l: 'Ça monte', n: 'C4 E4 G4' },
            { l: 'Ça descend', n: 'G4 E4 C4' },
          ],
        },
      ]),
    ],
  ],
  [
    'Premières chansons',
    'Des mélodies de quelques notes.',
    [SV('hot'), SV('mary'), SV('lune'), SV('jacques')],
  ],
  [
    'Lire pour chanter',
    'La portée et les durées.',
    [
      Th('staff'),
      Th('rhythm'),
      P('Lire Do Ré Mi Fa Sol', 'C4 E4 D4 F4 E4 G4:2 E4 C4:4', {
        d: "Choisis l'affichage Partition : lis chaque note avant de la chanter.",
      }),
      SV('maman'),
    ],
  ],
  [
    'Le souffle',
    'Notes longues et phrases entières.',
    [
      Th('souffle'),
      P('Notes longues', 'C4:4 D4:4 E4:4 F4:4 G4:4', {
        d: "4 temps par note, sans que la ligne bouge. En niveau Pro, tiens chaque note jusqu'au bout.",
      }),
      P("Une phrase d'un seul souffle", 'C4 D4 E4 F4 G4 A4 G4 F4 E4 D4 C4:4', {
        d: 'Inspire avant, puis chante toute la phrase sans reprendre ton souffle.',
      }),
      SV('auld'),
    ],
  ],
  [
    'Les sauts',
    'Tierces, quintes et arpèges.',
    [
      P('La tierce Do-Mi', 'C4 E4 C4 E4 D4 F4 D4 F4 E4 G4 E4 G4 C4:4', {
        d: 'On saute une note. Imagine le Mi avant de le chanter.',
      }),
      P('La quinte Do-Sol', 'C4:2 G4:2 C4:2 G4:2 D4:2 A4:2 G4:2 C4:4', {
        d: 'Le saut du début de « Ah ! vous dirai-je, maman ».',
      }),
      P("L'arpège Do-Mi-Sol-Do", 'C4 E4 G4:2 C4 E4 G4 C5:2 G4 E4 C4:4', {
        d: "Les notes de l'accord, une par une. Le Do aigu est une octave au-dessus.",
      }),
      Q_(
        'Quel intervalle ?',
        'interval',
        [
          {
            h: 'Les intervalles',
            p: "Un intervalle est l'écart entre deux notes. Seconde : deux notes voisines. Tierce : on saute une note. Quinte : le début de « Ah ! vous dirai-je ». Octave : deux notes du même nom.",
            ex: [
              { l: 'Seconde', n: 'C4 D4' },
              { l: 'Tierce', n: 'C4 E4' },
              { l: 'Quinte', n: 'C4 G4' },
              { l: 'Octave', n: 'C4 C5' },
            ],
          },
        ],
        { iv: [2, 4, 7, 12] }
      ),
    ],
  ],
  [
    'La gamme majeure',
    'Les 8 notes de Do à Do.',
    [
      Th('scale'),
      P('Gamme de Do majeur', scl('C4'), {
        d: 'Lentement. Mi-Fa et Si-Do sont des demi-tons : le Si doit être bien haut, tout près du Do.',
      }),
      P(
        'La gamme en tierces',
        'C4 E4 D4 F4 E4 G4 F4 A4 G4 B4 A4 C5:2 C5 A4 B4 G4 A4 F4 G4 E4 F4 D4 E4 C4:4',
        { d: "Une vocalise classique : on saute une note, on recule d'une." }
      ),
      SV('joie'),
      SV('row'),
    ],
  ],
  [
    'Le rythme en chantant',
    'Chanter en mesure avec le métronome.',
    [
      Th('meter'),
      P('Noires et blanches', 'C4 C4 D4:2 E4 E4 F4:2 G4 G4 E4:2 C4:4', {
        d: 'Choisis le niveau Pro : chante pile sur le temps du métronome.',
      }),
      P('Les croches', 'C4:.5 C4:.5 D4 E4:.5 E4:.5 F4 G4:.5 F4:.5 E4:.5 D4:.5 C4:2', {
        d: 'Deux croches = un temps. Articule chaque croche avec une petite consonne : « da-da ».',
      }),
      Q_(
        'Quel rythme entends-tu ?',
        'rhythmear',
        [
          {
            h: 'Lire le rythme',
            p: 'Une noire dure un temps, une blanche deux, une croche un demi-temps.',
            ex: [
              { l: 'Noire, noire, blanche', n: 'C5 C5 C5:2' },
              { l: 'Des croches', n: 'C5:.5 C5:.5 C5:.5 C5:.5 C5:2' },
            ],
          },
        ],
        { cells: RCELLS1 }
      ),
      SV('birthday'),
    ],
  ],
  [
    'Le mode mineur',
    'Une couleur plus sombre.',
    [
      Th('minor'),
      P('Gamme de La mineur', scl('A3', NMIN), {
        d: 'Les mêmes notes que Do majeur, mais en partant de La. Écoute la couleur triste.',
      }),
      P('La tierce mineure', 'A3 C4 A3 C4:2 D4 F4 D4 F4:2 E4 G4 E4:4', {
        d: "Un ton et demi : un peu plus petite que la tierce majeure. C'est elle qui rend la musique triste.",
      }),
      Q_('Majeur ou mineur ?', 'chordq', [
        {
          h: 'Deux couleurs',
          p: 'Majeur sonne joyeux et lumineux. Mineur sonne triste ou mystérieux.',
          ex: [
            { l: 'Majeur', n: 'C4+E4+G4:2' },
            { l: 'Mineur', n: 'C4+D#4+G4:2' },
          ],
        },
      ]),
      SV('green'),
    ],
  ],
  [
    'Les demi-tons',
    'Les plus petits écarts.',
    [
      Th('alter'),
      P('Mi-Fa et Si-Do', 'E4 F4 E4 F4 E4:2 B4 C5 B4 C5 B4:2 C5:4', {
        d: 'Les demi-tons naturels : monte à peine.',
      }),
      P('Chanter les dièses', 'F4 F#4 G4:2 G4 F#4 F4:2 C4 C#4 D4:2 D4 C#4 C4:2', {
        d: 'Le dièse est collé à la note du dessus. Vise juste, sans glisser.',
      }),
      P('La gamme chromatique', 'C4 C#4 D4 D#4 E4 F4 F#4 G4:2 G4 F#4 F4 E4 D#4 D4 C#4 C4:2', {
        d: 'Que des demi-tons : vise la justesse, pas la vitesse.',
      }),
    ],
  ],
  [
    'Vocalises',
    'Une voix souple et agile.',
    [
      P(
        'Vocalise 1-2-3-2-1',
        'C4:.5 D4:.5 E4:.5 D4:.5 C4 D4:.5 E4:.5 F4:.5 E4:.5 D4 E4:.5 F4:.5 G4:.5 F4:.5 E4:2',
        { d: 'Sur « a », bien lié, sans couper le son entre les notes.' }
      ),
      P(
        'Vocalise 1-3-5-3-1',
        'C4:.5 E4:.5 G4:.5 E4:.5 C4 D4:.5 F#4:.5 A4:.5 F#4:.5 D4 E4:.5 G#4:.5 B4:.5 G#4:.5 E4:2',
        { d: "L'arpège monte d'un ton à chaque reprise. Reste détendu." }
      ),
      P(
        'La gamme rapide',
        'C4:.5 D4:.5 E4:.5 F4:.5 G4:.5 A4:.5 B4:.5 C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5 C4:2',
        { d: "D'abord en Facile, puis en Pro au métronome lent. La vitesse viendra." }
      ),
      SV('yankee'),
    ],
  ],
  [
    'Étendre sa voix',
    "Vers le grave et l'aigu, sans forcer.",
    [
      Th('tessiture'),
      P(
        "Vers l'aigu",
        'C4 E4 G4 C5:2 G4 E4 C4:2 D4 F#4 A4 D5:2 A4 F#4 D4:2 E4 G#4 B4 E5:2 B4 G#4 E4:2',
        { d: "L'arpège monte d'un ton à chaque fois. Arrête-toi dès que ça tire." }
      ),
      P('Vers le grave', 'G4 E4 C4 G3:2 C4 E4 G4:2 F4 D4 A#3 F3:2 A#3 D4 F4:2', {
        d: 'Relâche la mâchoire et ne pousse pas le grave : laisse-le venir.',
      }),
      P('Le passage', 'C4:2 G4:2 C5:4 G4:2 E4:2 C4:4', {
        d: "Glisse doucement d'une note à l'autre, comme une sirène, sans à-coup.",
      }),
    ],
  ],
  [
    'Chanter accompagné',
    'Garder la justesse avec le piano.',
    [
      SV(
        'saints',
        "Laisse l'accompagnement activé : le piano joue la basse pendant que tu chantes. Écoute-le pour rester juste."
      ),
      SV('susanna'),
      SV('jingle'),
      SV('petitjean'),
    ],
  ],
  [
    'Interpréter',
    'Nuances, legato et expression.',
    [
      Th('interp'),
      Th('tempo'),
      SV(
        'douce',
        'Chante tout en legato, doucement (piano), et laisse la voix grandir sur les notes aiguës.'
      ),
      SV('amazing', 'Respire à la fin de chaque phrase, jamais au milieu.'),
    ],
  ],
  [
    'Répertoire',
    'De belles mélodies à chanter.',
    [
      SV('oldmac'),
      SV('london'),
      SV('canon'),
      SV(
        'green',
        "Greensleeves en entier, avec l'accompagnement. Vise 3 étoiles en Intermédiaire."
      ),
    ],
  ],
]);
const COURSE = {
  solf: C_SOLF,
  piano: C_PIANO,
  guitare: C_GUI,
  violon: C_VIO,
  saxo: C_SAX,
  chant: C_CHANT,
};
const LES = [];
for (const k in COURSE) {
  const C = COURSE[k];
  C.l = C.l.map((l, i) => {
    const r = l.ref && SG(l.ref);
    const o = {
      ...l,
      inst: k,
      id: C.p + (i + 1),
      les: 1,
      n: i + 1,
      c: C.u[l.u].t,
      hands: l.hands || 'right',
      l: l.u < 4 ? 1 : l.u < 10 ? 2 : 3,
      ...(r ? { s: r.s, lh: r.lh, m: r.m, pk: r.pk, ts: r.ts } : {}),
    };
    o.g = LES.length;
    LES.push(o);
    return o;
  });
}
