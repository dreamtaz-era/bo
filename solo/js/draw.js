/* Solo — Dessin : partition, notes qui tombent, notes qui défilent, instrument à l'écran */

/* ---------- partition ---------- */
function staff() {
  const s = $('staff');
  if (!s || !hasStaff() || $('play').hidden) return;
  const G = grand(),
    H = G ? 210 : 150;
  s.style.height = H + 'px';
  const W = s.clientWidth || 340,
    sp = 46,
    x0 = 58,
    n = Math.max(3, Math.floor((W - x0 - 14) / sp)),
    start = Math.max(0, Math.min(idx - 1, steps.length - n));
  const TB = G ? 80 : 90,
    BB = 160,
    Yt = d => TB - (d - 30) * 5,
    Yb = d => BB - (d - 18) * 5;
  let g = '';
  const lines = b => {
    for (let i = 0; i < 5; i++) {
      const y = b - i * 10;
      g += `<line x1="4" x2="${W - 4}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".5"/>`;
    }
  };
  for (let i = start; i < Math.min(steps.length, start + n); i++)
    if (i === idx && !done) {
      const x = x0 + (i - start) * sp + 16;
      g += `<rect x="${x - 19}" y="4" width="38" height="${H - 8}" rx="10" fill="var(--blue)" opacity=".13"/>`;
    }
  lines(TB);
  g += `<text x="4" y="${TB + 2}" font-size="60" font-family="'Noto Music',serif" fill="currentColor">𝄞</text>`;
  if (G) {
    lines(BB);
    g += `<text x="6" y="${BB - 10}" font-size="40" font-family="'Noto Music',serif" fill="currentColor">𝄢</text><line x1="4" x2="4" y1="${TB - 40}" y2="${BB}" stroke="currentColor" stroke-width="2"/>`;
  }
  if (STF.ts && start === 0) {
    const [ta, tb] = STF.ts.split('/'),
      tsd = B => {
        g += `<text x="49" y="${B - 21}" text-anchor="middle" font-size="19" font-weight="700" font-family="Lexend" fill="currentColor">${ta}</text><text x="49" y="${B - 1}" text-anchor="middle" font-size="19" font-weight="700" font-family="Lexend" fill="currentColor">${tb}</text>`;
      };
    tsd(TB);
    if (G) tsd(BB);
  }
  for (let i = start; i < Math.min(steps.length, start + n); i++) {
    const x = x0 + (i - start) * sp + 16;
    if (STF.m && i > start) {
      const ba = barOf(steps[i - 1].t),
        bb = barOf(steps[i].t);
      if (bb > ba) {
        const xb = x - sp / 2;
        g += `<line x1="${xb}" x2="${xb}" y1="${TB - 40}" y2="${G ? BB : TB}" stroke="currentColor" stroke-width="1.4" opacity=".75"/><text x="${xb}" y="${TB - 47}" text-anchor="middle" font-size="10" font-family="Lexend" fill="var(--mute)">${bb + 1}</text>`;
      }
    }
    const lab = {};
    steps[i].n.forEach(e => {
      const w = written(e.m),
        fl = isFl(e),
        d = dia(fl ? w + 1 : w),
        bass = G && e.h === 'L',
        y = bass ? Yb(d) : Yt(d),
        Y = bass ? Yb : Yt,
        lo = bass ? 16 : 28,
        hi = bass ? 28 : 40;
      const col =
        i < idx || (got.has(e.m) && i === idx)
          ? 'var(--mute)'
          : i === idx && !done
            ? e.h === 'L' && hands === 'both'
              ? 'var(--pink)'
              : 'var(--blue)'
            : 'currentColor';
      for (let L = lo; L >= d; L -= 2)
        g += `<line x1="${x - 11}" x2="${x + 11}" y1="${Y(L)}" y2="${Y(L)}" stroke="currentColor"/>`;
      for (let L = hi; L <= d; L += 2)
        g += `<line x1="${x - 11}" x2="${x + 11}" y1="${Y(L)}" y2="${Y(L)}" stroke="currentColor"/>`;
      g += `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.8" transform="rotate(-20 ${x} ${y})" fill="${e.d >= 2 ? 'var(--card)' : col}" stroke="${col}" stroke-width="2"/>`;
      if (fl) g += `<text x="${x - 20}" y="${y + 4}" font-size="16" fill="${col}">♭</text>`;
      else if (SH[pc(w)])
        g += `<text x="${x - 21}" y="${y + 5}" font-size="15" fill="${col}">♯</text>`;
      if (e.d < 4) {
        const up = d < (bass ? 22 : 34),
          sx = up ? x + 6 : x - 6,
          y2 = up ? y - 30 : y + 30;
        g += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${y2}" stroke="${col}" stroke-width="1.6"/>`;
        {
          let dd = e.d;
          const tri =
            Math.abs(dd * 3 - Math.round(dd * 3)) < 1e-6 &&
            Math.abs(dd * 8 - Math.round(dd * 8)) > 1e-6;
          if (tri) dd *= 1.5;
          const nf = dd < 1 - 1e-6 ? (dd >= 0.5 - 1e-6 ? 1 : dd >= 0.25 - 1e-6 ? 2 : 3) : 0;
          for (let f = 0; f < nf; f++) {
            const yy = y2 + (up ? f * 6 : -f * 6);
            g += `<path d="M${sx} ${yy} q9 ${up ? 8 : -8} 6 ${up ? 18 : -18}" fill="none" stroke="${col}" stroke-width="1.8"/>`;
          }
        }
      }
      if ([0.375, 0.75, 1.5, 3, 6].some(v => Math.abs(e.d - v) < 1e-6))
        g += `<circle cx="${x + 11}" cy="${y - 2}" r="1.8" fill="${col}"/>`;
      const row = bass ? 'L' : 'R';
      (lab[row] = lab[row] || { col, ns: [] }).ns.push([w, fl ? nm(w + 1) + '♭' : nm(w)]);
    });
    /* nom des notes sous la portée : un accord s'écrit sur une ligne, resserrée pour tenir */
    if (lvl === 'easy' || (i === idx && names()))
      for (const row in lab) {
        const { col, ns } = lab[row],
          t = ns
            .sort((a, b) => b[0] - a[0])
            .map(n => n[1])
            .join('·'),
          ty = G ? (row === 'L' ? H - 3 : H - 17) : H - 3,
          fit = t.length > 6 ? ` textLength="${sp - 4}" lengthAdjust="spacingAndGlyphs"` : '';
        g += `<text x="${x}" y="${ty}" text-anchor="middle" font-size="${ns.length > 1 ? 10 : 11}"${fit} font-weight="700" font-family="Lexend" fill="${col}">${t}</text>`;
      }
  }
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.innerHTML = g;
}
const ro = new ResizeObserver(() => staff());
ro.observe($('staff'));

/* ---------- notes qui tombent (piano) ---------- */
let SPD = 1,
  FRETS = 13,
  playing = null,
  rollPos = 0,
  rollRaf = 0,
  rollZoom = 0,
  lsT = 0,
  lsFrom = 0,
  lsBeat = 1;
function rollLoop() {
  cancelAnimationFrame(rollRaf);
  const cv = $('roll');
  if (!cv) return;
  rollPos = steps[idx] ? steps[idx].t - 2 : 0;
  rollZoom = 0;
  const draw = () => {
    if ($('play').hidden || !cv.isConnected) return;
    const kb = $('kb'),
      W = kb.offsetWidth,
      H = cv.clientHeight,
      dpr = window.devicePixelRatio || 1;
    if (!W || !H) {
      rollRaf = requestAnimationFrame(draw);
      return;
    }
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tgt = running
      ? (performance.now() - tS) / 1000 / (60 / bpm)
      : playing
        ? lsFrom + (performance.now() - lsT) / 1000 / lsBeat
        : steps[idx]
          ? steps[idx].t
          : total;
    rollPos = running || playing ? tgt : rollPos + (tgt - rollPos) * 0.16;
    // pixels par temps : en paysage on garde au moins 3 temps et demi visibles au-dessus du clavier
    /* zoom : en mode guidé, les passages rapides s'étirent pour que chaque note garde la place
       d'afficher son nom (et son doigté) ; en mode Pro la vitesse de chute reste fixe */
    let pxb = isLay() ? Math.max(46, H / 3.4) : Math.max(50, H / 4.2);
    if (lvl !== 'pro') {
      const nx = steps.slice(idx, idx + 8).flatMap(s => s.n),
        md = Math.max(0.25, Math.min(1, ...nx.map(e => e.d))),
        need = (nx.some(e => e.f) ? 46 : 26) / md;
      pxb = Math.max(pxb, Math.min(need, H / 1.8));
    }
    rollZoom = rollZoom ? rollZoom + (pxb - rollZoom) * 0.08 : pxb;
    pxb = rollZoom;
    const ahead = H / pxb;
    const keys = {};
    kb.querySelectorAll('[data-m]').forEach(
      k =>
        (keys[k.dataset.m] = { x: k.offsetLeft, w: k.offsetWidth, b: k.classList.contains('bkk') })
    );
    x.fillStyle = '#120c26';
    x.fillRect(0, 0, W, H);
    /* couloirs : touches noires un peu plus sombres, un trait discret à chaque Do */
    for (const m in keys) {
      const k = keys[m];
      if (k.b) {
        x.fillStyle = 'rgba(0,0,0,.22)';
        x.fillRect(k.x, 0, k.w, H);
      }
      if (m % 12 === 0) {
        x.fillStyle = 'rgba(255,255,255,.09)';
        x.fillRect(k.x, 0, 1, H);
      }
    }
    /* temps et barres de mesure */
    for (let b = Math.floor(rollPos); b < rollPos + ahead + 1; b++) {
      const y = H - (b - rollPos) * pxb;
      x.fillStyle = isBar(b) ? 'rgba(255,255,255,.11)' : 'rgba(255,255,255,.03)';
      x.fillRect(0, y, W, 1);
    }
    x.textAlign = 'center';
    steps.forEach((st, i) =>
      st.n.forEach(e => {
        const k = keys[e.m];
        if (!k) return;
        const yb = H - (e.t - rollPos) * pxb,
          yt = yb - e.d * pxb + 3;
        if (yb < 0 || yt > H) return;
        const past = i < idx || done,
          c = i === idx && !done,
          hit = c && got.has(e.m),
          lh = e.h === 'L' && isPiano() && hands === 'both';
        const col = hit ? '25,195,125' : ncol(e.m, lh),
          pad = k.b ? 1 : 2,
          h = Math.max(8, yb - yt),
          w = k.w - pad * 2,
          r = Math.min(9, w / 2.6, h / 2);
        /* les notes lointaines sont plus discrètes : l'œil va vers celles qui arrivent */
        const near = Math.max(0, Math.min(1, 1 - (e.t - rollPos) / ahead));
        x.globalAlpha = past ? 0.14 : c ? 1 : 0.62 + 0.38 * near;
        if (c || (NEON() && !past)) {
          x.shadowColor = `rgb(${col})`;
          x.shadowBlur = c ? 20 : 10;
        }
        const gr = x.createLinearGradient(0, yt, 0, yt + h);
        gr.addColorStop(0, `rgba(${col},.78)`);
        gr.addColorStop(1, `rgb(${col})`);
        x.fillStyle = gr;
        x.beginPath();
        x.roundRect ? x.roundRect(k.x + pad, yt, w, h, r) : x.rect(k.x + pad, yt, w, h);
        x.fill();
        x.shadowBlur = 0;
        if (c) {
          x.strokeStyle = '#fff';
          x.lineWidth = 2.5;
          x.stroke();
        } else if (!past && h > 10) {
          x.fillStyle = 'rgba(255,255,255,.28)'; // reflet sur le haut de la note
          x.fillRect(k.x + pad + r, yt + 2, Math.max(0, w - 2 * r), 1.5);
        }
        if (e.f && lvl !== 'pro' && !past && h >= 20) {
          const rr = Math.min(9, w / 2 - 1),
            cx = k.x + k.w / 2,
            cy = yt + rr + 3;
          x.fillStyle = '#fff';
          x.beginPath();
          x.arc(cx, cy, rr, 0, 7);
          x.fill();
          x.fillStyle = `rgb(${col})`;
          x.font = `700 ${Math.round(rr * 1.3)}px Lexend,sans-serif`;
          x.textBaseline = 'middle';
          x.fillText(e.f, cx, cy + 1);
          x.textBaseline = 'alphabetic';
        }
        /* nom de la note, en bas de la note, taille selon la largeur du couloir */
        const room = h - (e.f && lvl !== 'pro' && h >= 20 ? 2 * Math.min(9, w / 2 - 1) + 6 : 0),
          fs = Math.round(Math.min(15, w * 0.46, room - 4));
        if ((lvl === 'easy' || (c && names())) && !past && w >= 11 && fs >= 9) {
          x.font = `700 ${fs}px Lexend,sans-serif`;
          x.fillStyle = '#fff';
          x.shadowColor = 'rgba(0,0,0,.35)';
          x.shadowBlur = 3;
          const t = isFl(e) ? nm(e.m + 1) + '♭' : nm(e.m);
          x.fillText(fs < 12 ? t.replace('#', '♯') : t, k.x + k.w / 2, yb - Math.max(5, fs * 0.45));
          x.shadowBlur = 0;
        }
        x.globalAlpha = 1;
      })
    );
    /* ligne d'arrivée */
    const g = x.createLinearGradient(0, H - 30, 0, H);
    g.addColorStop(0, 'rgba(255,194,26,0)');
    g.addColorStop(1, 'rgba(255,194,26,.24)');
    x.fillStyle = g;
    x.fillRect(0, H - 30, W, 30);
    x.fillStyle = '#ffc21a';
    x.fillRect(0, H - 2.5, W, 2.5);
    rollRaf = requestAnimationFrame(draw);
  };
  draw();
}

/* ---------- notes qui défilent (guitare, violon, saxo) ---------- */
function hwyLoop() {
  cancelAnimationFrame(rollRaf);
  const cv = $('hwy');
  if (!cv) return;
  rollPos = steps[idx] ? steps[idx].t - 1 : 0;
  const I = INST[inst],
    sax = inst === 'saxo',
    lanes = sax ? [...new Set(steps.flatMap(s => s.n.map(e => e.m)))].sort((a, b) => b - a) : I.str,
    LH = sax ? Math.max(22, Math.min(34, 240 / lanes.length)) : inst === 'violon' ? 36 : 30;
  cv.style.height = lanes.length * LH + 'px';
  const laneOf = m => {
    if (sax) return { i: lanes.indexOf(m), t: label(m) };
    const p = pos(m, I.str);
    return p ? { i: p.i, t: inst === 'violon' ? vfinger(p.f) : String(p.f) } : null;
  };
  const draw = () => {
    if ($('play').hidden || !cv.isConnected) return;
    const W = cv.clientWidth,
      H = cv.clientHeight,
      dpr = window.devicePixelRatio || 1;
    if (!W) {
      rollRaf = requestAnimationFrame(draw);
      return;
    }
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tgt = running
      ? (performance.now() - tS) / 1000 / (60 / bpm)
      : playing
        ? lsFrom + (performance.now() - lsT) / 1000 / lsBeat
        : steps[idx]
          ? steps[idx].t
          : total;
    rollPos = running || playing ? tgt : rollPos + (tgt - rollPos) * 0.16;
    const hx = 64,
      pxb = Math.max(60, (W - hx) / 5);
    x.fillStyle = '#140e2b';
    x.fillRect(0, 0, W, H);
    lanes.forEach((ln, i) => {
      const y = i * LH + LH / 2;
      x.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.06)';
      x.fillRect(0, i * LH, W, LH);
      x.fillStyle = '#e6dccb';
      x.globalAlpha = 0.35;
      x.fillRect(hx, y - 0.75 - (sax ? 0 : i * 0.15), W, 1.5 + (sax ? 0 : i * 0.3));
      x.globalAlpha = 1;
      x.fillStyle = '#c9c2dc';
      x.font = '600 11px Lexend,sans-serif';
      x.textAlign = 'left';
      x.textBaseline = 'middle';
      x.fillText(sax ? label(ln) : I.sn[i], 6, y);
    });
    for (let b = Math.floor(rollPos); b < rollPos + (W - hx) / pxb + 1; b++) {
      const X = hx + (b - rollPos) * pxb;
      x.fillStyle = isBar(b) ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.04)';
      x.fillRect(X, 0, 1, H);
    }
    steps.forEach((st, si) =>
      st.n.forEach(e => {
        const L = laneOf(e.m);
        if (!L || L.i < 0) return;
        const X = hx + (e.t - rollPos) * pxb,
          w = Math.max(LH - 6, e.d * pxb - 4);
        if (X > W || X + w < 0) return;
        const past = si < idx || done,
          c = si === idx && !done,
          hit = c && got.has(e.m),
          col = hit ? '25,195,125' : ncol(e.m, false),
          y = L.i * LH + 3,
          h = LH - 6;
        x.globalAlpha = past ? 0.2 : 1;
        if (c || (NEON() && !past)) {
          x.shadowColor = `rgb(${col})`;
          x.shadowBlur = c ? 16 : 9;
        }
        x.fillStyle = `rgb(${col})`;
        x.beginPath();
        x.roundRect ? x.roundRect(X, y, w, h, h / 2) : x.rect(X, y, w, h);
        x.fill();
        x.shadowBlur = 0;
        if (c) {
          x.strokeStyle = '#fff';
          x.lineWidth = 2;
          x.stroke();
        }
        if (!past && (lvl !== 'pro' || c)) {
          x.fillStyle = '#fff';
          x.font = `700 ${Math.min(14, h - 4)}px Lexend,sans-serif`;
          x.textAlign = 'left';
          x.textBaseline = 'middle';
          x.fillText(lvl === 'easy' || !sax ? L.t : '', X + 7, y + h / 2 + 1);
        }
        x.globalAlpha = 1;
      })
    );
    x.fillStyle = '#ffc21a';
    x.fillRect(hx - 2, 0, 3, H);
    rollRaf = requestAnimationFrame(draw);
  };
  draw();
}

/* ---------- instrument à l'écran : clavier, manche, saxo ---------- */
function view() {
  const I = INST[inst],
    v = $('view'),
    pf = $('pFing');
  const all = steps.flatMap(s => s.n.map(e => e.m)),
    lo = Math.min(...all),
    hi = Math.max(...all);
  pf.classList.toggle('piano', isPiano() || inst === 'chant');
  hide('rot');
  if (inst === 'chant') {
    v.innerHTML = '<canvas id="voc" aria-label="Courbe de ta voix"></canvas>';
    $('vnote').textContent = '';
    requestAnimationFrame(vocLoop);
    return;
  }
  if (isPiano()) {
    let lo2 = lo,
      hi2 = hi;
    KBW = null;
    {
      let nw = 0;
      for (let m = lo; m <= hi; m++) if (isW(m)) nw++;
      // touches blanches visibles : en paysage, des touches d'environ 31 px, assez larges pour lire les notes
      const MW = isLay()
          ? Math.max(22, Math.min(30, Math.round((layW() - 24) / 31)))
          : innerWidth > innerHeight
            ? 36
            : 22,
        SEM = Math.round((MW * 12) / 7) - 1;
      if (nw > MW) {
        const st0 = steps[Math.min(idx, steps.length - 1)] || steps[0],
          c0 = st0.n.map(e => e.m),
          near = steps.slice(idx, idx + 6).flatMap(x => x.n.map(e => e.m)),
          pk = a => [Math.min(...a), Math.max(...a)];
        let [p, q] = pk(c0);
        if (q - p <= SEM && near.length) {
          const [n1, n2] = pk(near);
          if (n2 - n1 <= SEM) {
            p = n1;
            q = n2;
          }
        }
        const W2 = Math.max(SEM, q - p),
          c = (p + q) / 2;
        lo2 = Math.max(lo, Math.round(c - W2 / 2));
        hi2 = Math.min(hi, lo2 + W2);
        lo2 = Math.max(lo, hi2 - W2);
        KBW = { a: lo2, z: hi2 };
      }
    }
    let a = lo2,
      z = hi2;
    while (!isW(a)) a--;
    while (!isW(z)) z++;
    const cnt = () => {
      let n = 0;
      for (let m = a; m <= z; m++) if (isW(m)) n++;
      return n;
    };
    let side = 0;
    while (cnt() < (isLay() ? 15 : 10)) {
      if (side++ % 2) {
        a--;
        while (!isW(a)) a--;
      } else {
        z++;
        while (!isW(z)) z++;
      }
    }
    const W = [],
      B = [];
    for (let m = a; m <= z; m++) (isW(m) ? W : B).push(m);
    const bw = 60 / W.length;
    if (W.length > 14 && !isLay() && innerHeight > innerWidth) show('rot');
    v.innerHTML = `<div class="kbw">${hasFing() ? '<canvas id="roll" aria-label="Notes qui tombent"></canvas>' : ''}<div class="kb" id="kb">${W.map(m => `<button class="wk" data-m="${m}" aria-label="${nm(m)}${oc(m)}">${lvl === 'easy' && W.length <= (isLay() ? 30 : 15) ? nm(m) : m % 12 === 0 ? 'Do' : ''}</button>`).join('')}${B.map(
      m => {
        const w = W.filter(x => x < m).length;
        return `<button class="bkk" data-m="${m}" aria-label="${nm(m)}${oc(m)}" style="left:${(w / W.length) * 100 - bw / 2}%;width:${bw}%"></button>`;
      }
    ).join(
      ''
    )}</div></div>${hands === 'both' ? '<div class="legend"><span><i style="background:var(--blue)"></i>main droite</span><span><i style="background:var(--pink)"></i>main gauche</span></div>' : ''}`;
    $('vnote').textContent = '';
    if (hasFing()) requestAnimationFrame(rollLoop);
  } else if (inst === 'saxo') {
    const ns = [];
    for (let m = lo; m <= hi; m++) ns.push(m);
    v.innerHTML =
      (hasFing() ? '<canvas id="hwy" class="hwy" aria-label="Notes qui défilent"></canvas>' : '') +
      `<div class="sax"><svg id="fsvg" viewBox="0 0 100 200" role="img" aria-label="Doigté"></svg><div><div class="notes">${ns.map(m => `<button data-m="${m}">${label(m)}</button>`).join('')}</div><p class="small">Les clés à boucher sont en bleu. Notes écrites pour sax alto.</p></div></div>`;
    $('vnote').textContent = '';
    if (hasFing()) requestAnimationFrame(hwyLoop);
  } else {
    const S = I.str,
      need = Math.max(0, ...steps.flatMap(st => st.n.map(e => (pos(e.m, S) || { f: 0 }).f))),
      max = inst === 'violon' ? 7 : Math.min(12, Math.max(5, need));
    FRETS = max + 1;
    const cols = `58px repeat(${max + 1},minmax(0,1fr))`;
    v.innerHTML =
      (hasFing() ? '<canvas id="hwy" class="hwy" aria-label="Notes qui défilent"></canvas>' : '') +
      `<div class="neck" style="grid-template-columns:${cols}">${S.map((s, i) => `<div class="n">${I.sn[i]}</div>` + Array.from({ length: max + 1 }, (_, f) => `<button class="c${f === 0 ? ' o' : ''}" style="--sw:${1 + i * 0.5}px" data-m="${s + f}" aria-label="${I.sn[i]} ${f}"><b></b></button>`).join('')).join('')}</div><div class="frets" style="grid-template-columns:${cols}"><span></span>${Array.from({ length: max + 1 }, (_, f) => `<span>${f === 0 ? 'vide' : inst === 'guitare' && [3, 5, 7, 9, 12].includes(f) ? f : ''}</span>`).join('')}</div>`;
    $('vnote').textContent =
      inst === 'violon'
        ? 'Le chiffre = le doigt à poser (0 = corde à vide).'
        : 'Le chiffre = la case. 0 = corde à vide.';
    if (hasFing()) requestAnimationFrame(hwyLoop);
  }
}
function mark() {
  const v = $('view');
  v.querySelectorAll('.t,.tl').forEach(e => e.classList.remove('t', 'tl'));
  v.querySelectorAll('.c b').forEach(b => (b.textContent = ''));
  if (inst === 'saxo') drawSax([]);
  if (done || !cur() || !showHL()) return;
  todo().forEach(e => {
    const m = e.m;
    if (inst === 'guitare' || inst === 'violon') {
      const p = pos(m, INST[inst].str);
      if (p) {
        const c = v.querySelectorAll('.c')[p.i * FRETS + p.f];
        c.classList.add('t');
        c.querySelector('b').textContent = inst === 'violon' ? vfinger(p.f) : p.f;
      }
    } else
      v.querySelectorAll(`[data-m="${m}"]`).forEach(k =>
        k.classList.add(isPiano() && e.h === 'L' && hands === 'both' ? 'tl' : 't')
      );
    if (inst === 'saxo') drawSax(fing(m + 9));
  });
}
function drawSax(keys) {
  const s = $('fsvg');
  if (!s) return;
  const on = k => (keys.includes(k) ? 'var(--blue)' : 'transparent'),
    st = 'stroke="var(--ink)" stroke-width="2"';
  const hole = (k, y) =>
    `<circle cx="50" cy="${y}" r="10" fill="${on(k)}" ${st}/><text x="68" y="${y + 4}" font-size="9" fill="var(--mute)">${k[1]}</text>`;
  s.innerHTML = `<rect x="34" y="4" width="32" height="192" rx="16" fill="none" stroke="var(--line)" stroke-width="2"/>
 <ellipse cx="22" cy="22" rx="8" ry="5" fill="${on('oct')}" ${st}/><text x="8" y="40" font-size="8" fill="var(--mute)">octave</text>
 ${hole('L1', 30)}<ellipse cx="50" cy="45" rx="5" ry="3" fill="${on('bis')}" ${st}/>${hole('L2', 60)}${hole('L3', 86)}
 <ellipse cx="22" cy="92" rx="7" ry="4" fill="${on('G#')}" ${st}/><text x="4" y="105" font-size="8" fill="var(--mute)">Sol#</text>
 <line x1="36" y1="104" x2="64" y2="104" stroke="var(--line)" stroke-width="2"/>${hole('R1', 122)}${hole('R2', 148)}${hole('R3', 174)}
 <ellipse cx="80" cy="186" rx="7" ry="4" fill="${on('Eb')}" ${st}/><text x="74" y="198" font-size="8" fill="var(--mute)">Mib</text>
 <ellipse cx="22" cy="180" rx="7" ry="4" fill="${on('C')}" ${st}/><text x="6" y="194" font-size="8" fill="var(--mute)">Do grave</text>
 <ellipse cx="22" cy="164" rx="6" ry="4" fill="${on('C#')}" ${st}/>`;
}
