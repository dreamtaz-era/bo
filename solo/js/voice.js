/* Solo — Chant : la voix dessine une courbe */
const VOC = {
  h: [],
  brk: false,
  lm: null,
  since: 0,
  wm: null,
  ws: 0,
  q: 0,
  ok: false,
  lastV: null,
};
function guide() {
  if (inst !== 'chant' || done || running || $('play').hidden || !cur()) return;
  play(cur().n[0].m, 0.5, 0, 'piano', { v: 0.8 });
}
function voiceWrong(r) {
  if (done || !cur()) return;
  const need = todo()[0];
  errs++;
  errAt++;
  combo = 0;
  miss();
  shake();
  msg(
    `Tu chantes ${nm(written(r))}, il faut ${label(need.m)} : ${r < need.m ? 'monte' : 'descends'} un peu.`,
    'bad'
  );
  stage();
}
function voiceMic(res, lv, onset) {
  const L = $('mlev');
  if (L) L.style.width = Math.min(46, 4 + lv * 10) + 'px';
  const now = AC.currentTime;
  let mf = res && res.p > 0.6 ? 69 + 12 * Math.log2(res.f / 440) : null;
  const tg = !done && cur() ? todo()[0] : null;
  if (mf != null && accHears(Math.round(mf)) && !(tg && pc(Math.round(mf) - tg.m) === 0)) mf = null;
  let v = null,
    dev = null;
  if (mf != null) {
    const ref = tg ? tg.m : (VOC.lastV ?? mf),
      k = Math.round((mf - ref) / 12);
    v = mf - 12 * k;
    if (tg) dev = v - tg.m;
    VOC.lastV = v;
  }
  VOC.h.push({ t: now, v });
  while (VOC.h.length && now - VOC.h[0].t > 4) VOC.h.shift();
  const tol = lvl === 'pro' ? 0.3 : lvl === 'mid' ? 0.35 : 0.5;
  VOC.ok = dev != null && Math.abs(dev) <= tol;
  if (mf == null) {
    if (++VOC.q >= 3) VOC.brk = false;
    VOC.since = 0;
    VOC.wm = null;
    if (VOC.q > 30) $('mnote').textContent = "J'écoute…";
    return;
  }
  VOC.q = 0;
  if (onset) VOC.brk = false;
  if (!tg) return;
  if (VOC.ok && !(VOC.brk && tg.m === VOC.lm)) {
    if (!VOC.since) VOC.since = now;
    $('mnote').textContent = 'Juste !';
    VOC.wm = null;
    if (now - VOC.since >= (lvl === 'pro' ? 0.1 : lvl === 'mid' ? 0.22 : 0.18)) {
      VOC.since = 0;
      VOC.lm = tg.m;
      VOC.brk = true;
      submit(tg.m, true);
    }
    return;
  }
  VOC.since = 0;
  $('mnote').textContent =
    Math.abs(dev) < 1.5
      ? dev < 0
        ? 'Un peu plus haut ↑'
        : 'Un peu plus bas ↓'
      : "J'entends : " + nm(written(Math.round(v)));
  const r = Math.round(v),
    held = VOC.lm != null && pc(r - VOC.lm) === 0;
  if (Math.abs(dev) >= 0.6 && !held && lvl !== 'pro') {
    if (VOC.wm !== r) {
      VOC.wm = r;
      VOC.ws = now;
    } else if (VOC.ws && now - VOC.ws > 0.7) {
      VOC.ws = 0;
      voiceWrong(r);
    }
  } else VOC.wm = null;
}
function vocLoop() {
  cancelAnimationFrame(rollRaf);
  const cv = $('voc');
  if (!cv) return;
  rollPos = steps[idx] ? steps[idx].t - 1 : 0;
  const ms = steps.flatMap(s => s.n.map(e => e.m)),
    lo = (ms.length ? Math.min(...ms) : 60) - 3,
    hi = (ms.length ? Math.max(...ms) : 72) + 3;
  const draw = () => {
    if ($('play').hidden || !cv.isConnected) return;
    const W = cv.clientWidth,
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
    const rh = H / (hi - lo + 1),
      Y = m => Math.max(4, Math.min(H - 4, H - (m - lo + 0.5) * rh)),
      hx = Math.round(Math.min(130, W * 0.3)),
      pxb = Math.max(56, (W - hx) / 4.5),
      L0 = 30;
    x.fillStyle = '#140e2b';
    x.fillRect(0, 0, W, H);
    for (let m = lo; m <= hi; m++) {
      const y = H - (m - lo + 0.5) * rh,
        w = written(m);
      if (isW(w)) {
        x.fillStyle = 'rgba(255,255,255,.035)';
        x.fillRect(0, y - rh / 2, W, rh);
      }
      if (pc(w) === 0) {
        x.fillStyle = 'rgba(255,255,255,.14)';
        x.fillRect(0, y + rh / 2, W, 1);
      }
      if (isW(w) && rh >= 8) {
        x.fillStyle = '#8f87a8';
        x.font = `600 ${Math.min(11, Math.max(8, rh))}px Lexend,sans-serif`;
        x.textAlign = 'left';
        x.textBaseline = 'middle';
        x.fillText(nm(w), 4, y);
      }
    }
    for (let b = Math.floor(rollPos) - 4; b < rollPos + (W - hx) / pxb + 1; b++) {
      const X = hx + (b - rollPos) * pxb;
      if (X < L0) continue;
      x.fillStyle = b % 4 === 0 ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.035)';
      x.fillRect(X, 0, 1, H);
    }
    steps.forEach((st, si) =>
      st.n.forEach(e => {
        if (!hasFing() && si > idx) return;
        const X = hx + (e.t - rollPos) * pxb,
          w = Math.max(10, e.d * pxb - 4);
        if (X > W || X + w < L0) return;
        const past = si < idx || done,
          c = si === idx && !done,
          hit = c && got.has(e.m),
          col = hit ? '25,195,125' : ncol(e.m, false),
          bh = Math.max(8, rh * 0.8),
          y = Y(e.m) - bh / 2;
        x.globalAlpha = past ? 0.22 : 1;
        if (c || (NEON() && !past)) {
          x.shadowColor = `rgb(${col})`;
          x.shadowBlur = c ? 16 : 9;
        }
        x.fillStyle = `rgb(${col})`;
        x.beginPath();
        x.roundRect ? x.roundRect(X, y, w, bh, bh / 2) : x.rect(X, y, w, bh);
        x.fill();
        x.shadowBlur = 0;
        if (c) {
          x.strokeStyle = '#fff';
          x.lineWidth = 2;
          x.stroke();
        }
        if (!past && lvl === 'easy' && w > 26 && bh >= 11) {
          x.fillStyle = '#fff';
          x.font = `700 ${Math.min(12, bh - 2)}px Lexend,sans-serif`;
          x.textAlign = 'left';
          x.textBaseline = 'middle';
          x.fillText(nm(written(e.m)), X + 6, y + bh / 2 + 1);
        }
        x.globalAlpha = 1;
      })
    );
    const now = AC ? AC.currentTime : 0,
      hs = VOC.h,
      sp = 110;
    x.lineWidth = 3;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.strokeStyle = '#ffc21a';
    x.beginPath();
    let pen = false;
    for (let k = hs.length - 1; k >= 0; k--) {
      const p = hs[k],
        X = hx - (now - p.t) * sp;
      if (X < L0) break;
      if (p.v == null) {
        pen = false;
        continue;
      }
      const y = Y(p.v);
      if (!pen) {
        x.moveTo(X, y);
        pen = true;
      } else x.lineTo(X, y);
    }
    x.stroke();
    x.fillStyle = '#ffc21a';
    x.fillRect(hx - 1.5, 0, 3, H);
    const lp = hs[hs.length - 1];
    if (lp && lp.v != null && now - lp.t < 0.25) {
      const y = Y(lp.v);
      x.fillStyle = VOC.ok ? '#19c37d' : '#ffc21a';
      x.beginPath();
      x.arc(hx, y, 8, 0, 7);
      x.fill();
      x.strokeStyle = '#fff';
      x.lineWidth = 2;
      x.stroke();
    }
    rollRaf = requestAnimationFrame(draw);
  };
  draw();
}
