/* Solo — Diamants : portefeuille et boutique */
let WAL = Object.assign({ spent: 0, own: [], frz: 0, use: {} }, store.get('solo-gem') || {});
function walSave() {
  store.set('solo-gem', WAL);
}
const gems = () => Math.max(0, prog().xp - WAL.spent),
  owns = k => WAL.own.includes(k);
const SNDF = {
  epiano: (c, g, f, t, h) => {
    const o = c.createOscillator(),
      mo = c.createOscillator(),
      mg = c.createGain();
    o.frequency.value = f;
    mo.frequency.value = f;
    mg.gain.setValueAtTime(f * 2, t);
    mg.gain.exponentialRampToValueAtTime(Math.max(1, f * 0.2), t + 1.1);
    mo.connect(mg);
    mg.connect(o.frequency);
    o.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.15, t + 0.7);
    g.gain.setTargetAtTime(0, t + h, 0.22);
    const e = t + h + 1.1;
    o.start(t);
    mo.start(t);
    o.stop(e);
    mo.stop(e);
    return e;
  },
  organ: (c, g, f, t, h) => {
    const o = c.createOscillator(),
      s2 = c.createOscillator(),
      sg = c.createGain();
    o.setPeriodicWave(pw('organ'));
    o.frequency.value = f;
    s2.frequency.value = f / 2;
    sg.gain.value = 0.35;
    s2.connect(sg);
    sg.connect(g);
    o.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.015);
    g.gain.setValueAtTime(0.2, t + h);
    g.gain.linearRampToValueAtTime(0, t + h + 0.08);
    const e = t + h + 0.1;
    o.start(t);
    s2.start(t);
    o.stop(e);
    s2.stop(e);
    return e;
  },
  harpsi: (c, g, f, t, h) => {
    const o = c.createOscillator(),
      hp = c.createBiquadFilter(),
      lp = c.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.value = f;
    hp.type = 'highpass';
    hp.frequency.value = f * 0.9;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(12000, f * 12), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(800, f * 3), t + 0.6);
    o.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.9);
    g.gain.setTargetAtTime(0, t + h, 0.05);
    const e = t + h + 0.4;
    o.start(t);
    o.stop(e);
    return e;
  },
  box: (c, g, f, t, h) => {
    const a = c.createOscillator(),
      b = c.createOscillator(),
      bg = c.createGain();
    a.frequency.value = f * 2;
    b.frequency.value = f * 8;
    bg.gain.value = 0.16;
    b.connect(bg);
    bg.connect(g);
    a.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    const e = t + 1.7;
    a.start(t);
    b.start(t);
    a.stop(e);
    b.stop(e);
    return e;
  },
};
function prevSnd(k) {
  ac();
  [60, 64, 67, 72, 76].forEach((m, i) =>
    play(m, i === 4 ? 0.9 : 0.35, i * 0.2, 'piano', { snd: k })
  );
}
const RB = [
  '239,68,68',
  '245,110,45',
  '249,145,30',
  '250,180,25',
  '250,214,30',
  '120,205,60',
  '50,195,110',
  '20,190,175',
  '20,170,220',
  '59,120,246',
  '110,95,241',
  '170,80,240',
];
const ncol = (m, lh) => {
  const k = WAL.use.col,
    p = pc(written(m));
  return k === 'rainbow'
    ? RB[p]
    : k === 'neon'
      ? lh
        ? '255,46,166'
        : '0,234,255'
      : k === 'gold'
        ? lh
          ? '255,128,64'
          : '255,196,58'
        : lh
          ? '255,61,139'
          : '47,128,255';
};
const NEON = () => WAL.use.col === 'neon';
const SHOP = {
  snd: [
    ['piano', 'Piano à queue', 'Le son par défaut.', 0],
    ['epiano', 'Piano électrique', 'Doux et rond, le son des années 70.', 300],
    ['organ', 'Orgue', "Plein et tenu, comme à l'église.", 300],
    ['harpsi', 'Clavecin', 'Le son baroque, celui de Bach.', 300],
    ['box', 'Boîte à musique', 'Cristallin, comme une berceuse.', 250],
  ],
  col: [
    ['classic', 'Classique', 'Bleu, et rose pour la main gauche.', 0],
    [
      'rainbow',
      'Arc-en-ciel',
      'Une couleur par note : Do rouge, Ré orange, Mi jaune… On les reconnaît plus vite.',
      250,
    ],
    ['neon', 'Néon', 'Cyan et magenta lumineux.', 200],
    ['gold', 'Or', 'Des notes dorées.', 200],
  ],
};
const SNOW =
  '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" stroke="#8fd3ff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const SPK =
  '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function buy(k, p) {
  const g = gems();
  if (k === 'frz' && WAL.frz >= 2) {
    toast('Tu as déjà 2 gels de série en réserve.');
    return;
  }
  if (g < p) {
    toast('Il te manque ' + (p - g) + ' diamants : joue encore un peu !');
    return;
  }
  WAL.spent += p;
  if (k === 'frz') WAL.frz++;
  else {
    WAL.own.push(k);
    const [a, b] = k.split(':');
    if (a === 'snd' || a === 'col') WAL.use[a] = b;
  }
  walSave();
  {
    const S = stats();
    S.buy = 1;
    store.set('solo-stats', S);
  }
  setTimeout(checkBadges, 500);
  toast(
    k === 'frz'
      ? 'Gel de série acheté.'
      : k.startsWith('song:')
        ? 'Pièce débloquée : elle est dans ta playlist.'
        : 'Acheté et activé !'
  );
  if (k.startsWith('snd:')) prevSnd(k.slice(4));
  shopView();
  home();
}
function shopView() {
  const g = gems(),
    pb = (key, p) =>
      `<button class="btn primary${g < p ? ' poor' : ''}" data-buy="${key}" data-p="${p}" aria-label="Acheter pour ${p} diamants">${GEM}${p}</button>`;
  const item = (kind, [id, n, d, p], ic) => {
    const key = kind + ':' + id,
      mine = !p || owns(key),
      used = (WAL.use[kind] || (kind === 'snd' ? 'piano' : 'classic')) === id;
    return `<div class="shi">${ic}<span><b>${n}</b><small>${d}</small></span>${used ? '<span class="shok">Activé</span>' : mine ? `<button class="btn" data-use="${key}">Activer</button>` : pb(key, p)}</div>`;
  };
  let h = `<div class="shop-top"><h2 id="shopT">Boutique</h2><span class="gembig">${GEM}${g}</span></div><p class="small">Chaque XP gagné te rapporte un diamant. Ici, tout se paie en diamants, jamais en argent réel.</p>`;
  h += `<h3>Protéger ta série</h3><div class="shi"><span class="shic">${SNOW}</span><span><b>Gel de série</b><small>Un jour sans jouer ne casse pas ta série : fatigue, travail, voyage. Tu en as ${WAL.frz} sur 2.</small></span>${WAL.frz >= 2 ? '<span class="shok">Complet</span>' : pb('frz', 150)}</div>`;
  h +=
    `<h3>Pièces bonus</h3>` +
    SONGS.filter(x => x.bonus)
      .map(x => {
        const key = 'song:' + x.id;
        return `<div class="shi"><span class="shic l${x.l}"><span class="badge">${NOTE}</span></span><span><b>${title(x)}</b><small>${x.c} · ${LVN[x.l]}</small></span>${owns(key) ? `<button class="btn blue" data-s="${SONGS.indexOf(x)}">Jouer</button>` : pb(key, x.price)}</div>`;
      })
      .join('');
  h +=
    `<h3>Sons du clavier</h3><p class="small">Touche l'icône pour écouter avant d'acheter.</p>` +
    SHOP.snd
      .map(x =>
        item(
          'snd',
          x,
          `<button class="shic" data-prev="${x[0]}" aria-label="Écouter ${x[1]}">${SPK}</button>`
        )
      )
      .join('');
  h +=
    `<h3>Couleurs des notes</h3>` +
    SHOP.col
      .map(x => {
        const sw =
          x[0] === 'rainbow'
            ? [0, 2, 4, 5, 7, 9, 11].map(i => RB[i])
            : x[0] === 'neon'
              ? ['0,234,255', '255,46,166']
              : x[0] === 'gold'
                ? ['255,196,58', '255,128,64']
                : ['47,128,255', '255,61,139'];
        return item(
          'col',
          x,
          `<span class="shic sw">${sw.map(c => `<i style="background:rgb(${c})"></i>`).join('')}</span>`
        );
      })
      .join('');
  h +=
    '<div class="rbtns" style="margin-top:16px"><button class="btn" id="shopx">Fermer</button></div>';
  $('shopc').innerHTML = h;
}
