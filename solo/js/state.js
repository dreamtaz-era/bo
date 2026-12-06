/* Solo — Instruments et état de l'appli (morceau, niveau, mains, partie en cours) */
const LVN = ['Importé', 'Très facile', 'Facile', 'Moyen', 'Avancé'];
/* tout ce qui se joue : morceaux, partitions importées, leçons, exercices, révision du moment.
   « song » est un index dans cette liste. */
let IMP = store.get('solo-imp') || [],
  REV = [];
const ALL = () => SONGS.concat(IMP, LES, EXO, REV);
const lesIdx = g => SONGS.length + IMP.length + g,
  exoIdx = g => SONGS.length + IMP.length + LES.length + g;
const title = s => s.t + (s.ex ? ' (extrait)' : '');
const INST = {
  piano: {
    n: 'Piano',
    lo: 36,
    hi: 84,
    tips: [
      'Garde les doigts arrondis, comme si tu tenais une balle.',
      'Repère les groupes de 2 touches noires : le Do est toujours juste à gauche.',
      'Travaille chaque main seule avant de les assembler.',
      "Joue lentement d'abord : la vitesse vient toute seule.",
    ],
  },
  guitare: {
    n: 'Guitare',
    lo: 40,
    hi: 76,
    str: [64, 59, 55, 50, 45, 40],
    sn: ['Mi aigu', 'Si', 'Sol', 'Ré', 'La', 'Mi grave'],
    tips: [
      'Appuie juste derrière la frette, pas au milieu de la case.',
      'Garde le pouce derrière le manche.',
      'Si ça frise, appuie un peu plus fort ou rapproche-toi de la frette.',
    ],
  },
  violon: {
    n: 'Violon',
    lo: 55,
    hi: 83,
    str: [76, 69, 62, 55],
    sn: ['Mi', 'La', 'Ré', 'Sol'],
    tips: [
      "Garde l'archet droit, parallèle au chevalet.",
      'Pose le bout des doigts, bien arrondis.',
      "Écoute chaque note : au violon, la justesse se règle à l'oreille.",
    ],
  },
  saxo: {
    n: 'Saxo',
    lo: 51,
    hi: 76,
    tips: [
      'Souffle de façon régulière, avec le ventre.',
      'Bouche bien les trous avec le plat des doigts.',
      "Avec la clé d'octave, ne change pas ta façon de souffler.",
    ],
  },
  chant: {
    n: 'Chant',
    lo: 36,
    hi: 84,
    tips: [
      'Tiens-toi droit, épaules relâchées, pieds bien à plat.',
      'Respire par le ventre, pas en levant les épaules.',
      "Ne force jamais : si ça gratte, arrête et bois de l'eau.",
      'Chante sur « la » ou « ou », bouche bien ouverte.',
    ],
  },
};
const FING = {
  60: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3', 'C'],
  61: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3', 'C#'],
  62: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
  63: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3', 'Eb'],
  64: ['L1', 'L2', 'L3', 'R1', 'R2'],
  65: ['L1', 'L2', 'L3', 'R1'],
  66: ['L1', 'L2', 'L3', 'R2'],
  67: ['L1', 'L2', 'L3'],
  68: ['L1', 'L2', 'L3', 'G#'],
  69: ['L1', 'L2'],
  70: ['L1', 'bis'],
  71: ['L1'],
  72: ['L2'],
  73: [],
};
const fing = w => (w <= 73 ? FING[w] || [] : [...(FING[w - 12] || []), 'oct']);

const LVL = { easy: 'Facile', mid: 'Intermédiaire', pro: 'Pro' },
  HANDS = { right: 'Main droite', left: 'Main gauche', both: 'Deux mains' };

/* choix de l'élève, gardés d'une visite à l'autre (clé solo-pref) */
const pref = store.get('solo-pref') || {};
let inst = INST[pref.inst] ? pref.inst : 'piano', // instrument
  disp = pref.disp || 'fing', // affichage : 'fing' notes/doigté, 'staff' partition, 'both'
  uLvl = pref.lvl || 'easy', // niveau choisi par l'élève : 'easy' guidé, 'mid', 'pro' en rythme
  lvl = uLvl, // niveau de la partie en cours (une leçon peut en conseiller un autre)
  bpm = pref.bpm || 80, // tempo
  uHands = pref.hands || 'both', // mains choisies
  hands = uHands, // mains de la partie en cours (une leçon peut les imposer)
  tab = pref.tab || 'path', // onglet de l'accueil
  song = 0; // index dans ALL()

/* partie en cours */
let steps = [], // étapes à jouer : { t, d, n: [{ m, h, f… }] }
  idx = 0, // étape actuelle
  got = new Set(), // notes de l'étape déjà jouées
  errs = 0,
  hits = 0,
  missed = {}, // erreurs par note
  errAt = 0, // erreurs sur l'étape actuelle (au niveau moyen, le nom s'affiche après 2)
  t0 = 0, // début de la partie
  done = false,
  micOn = false,
  running = false, // mode pro lancé
  tl = [], // mode pro : début et fin de chaque étape, en secondes
  tS = 0, // mode pro : instant de départ
  combo = 0, // série en cours
  best = 0, // meilleure série
  raf2 = 0, // animation du mode pro
  clicks = [], // clics de métronome programmés
  total = 0, // durée du morceau, en temps
  gain = 0; // XP gagnés
const save = () => store.set('solo-pref', { inst, disp, lvl: uLvl, bpm, hands: uHands, tab });
const isPiano = () => inst === 'piano';
const grand = () => isPiano() && hands !== 'right';
const today = () => {
  const d = new Date();
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const GOAL = 200;
