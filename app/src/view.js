var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const V = { cam: { s: 40, a: 0, ox: 0, oy: 0 }, fitS: 40, pops: [], sel: null, hover: null, preview: null, castMode: null, pad: { t: 124, b: 96, l: 10, r: 10 } };
  let cv, ctx, dpr = 1, W = 0, H = 0, board = null, boardFor = null, boardDep = -1;
  const A = () => HX.Art;
  const PX = 72;
  V.C = HX.COLS; V.R = HX.ROWS;
  V.dims = def => { V.C = (def && def.cols) || HX.COLS; V.R = (def && def.rows) || HX.ROWS; };

  V.init = function (canvas) {
    cv = canvas;
    ctx = cv.getContext('2d');
    window.addEventListener('resize', () => V.resize(true));
    V.bindInput();
  };
  V.resize = function (refit) {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5) * ((HX.save && HX.save.opt.res) || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (refit) V.fit();
  };
  V.tapAt = function (cx, cy) {
    if (!cv || !V.onTap) return;
    const r = cv.getBoundingClientRect(), sx = cx - r.left, sy = cy - r.top, w = V.toWorld(sx, sy);
    V.onTap(w[0], w[1], sx, sy);
  };
  V.landscape = () => W > H * 1.05;

  V.toScreen = function (x, y) {
    const { s, a, ox, oy } = V.cam, c = Math.cos(a), n = Math.sin(a);
    return [s * (c * x - n * y) + ox, s * (n * x + c * y) + oy];
  };
  V.toWorld = function (sx, sy) {
    const { s, a, ox, oy } = V.cam, c = Math.cos(a), n = Math.sin(a);
    const X = (sx - ox) / s, Y = (sy - oy) / s;
    return [c * X + n * Y, -n * X + c * Y];
  };
  V.fit = function () {
    if (!W) return;
    const a = V.landscape() ? -Math.PI / 2 : 0, c = Math.cos(a), n = Math.sin(a);
    const pad = V.landscape() ? { t: 54, b: 12, l: 86, r: 170 } : V.pad;
    const pts = [[-.3, -1.4], [V.C + .3, -1.4], [-.3, V.R + .3], [V.C + .3, V.R + .3]].map(([x, y]) => [c * x - n * y, n * x + c * y]);
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0])), minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
    const aw = W - pad.l - pad.r, ah = H - pad.t - pad.b;
    const s = Math.min(aw / (maxX - minX), ah / (maxY - minY));
    V.cam = { s, a, ox: pad.l + (aw - s * (maxX - minX)) / 2 - s * minX, oy: pad.t + (ah - s * (maxY - minY)) / 2 - s * minY };
    V.fitS = s;
  };
  V.zoomAt = function (sx, sy, f) {
    const p = V.toWorld(sx, sy);
    const s = Math.max(V.fitS * .8, Math.min(V.fitS * 4, V.cam.s * f));
    V.cam.s = s;
    const c = Math.cos(V.cam.a), n = Math.sin(V.cam.a);
    V.cam.ox = sx - s * (c * p[0] - n * p[1]);
    V.cam.oy = sy - s * (n * p[0] + c * p[1]);
    V.clamp();
  };
  V.pan = function (dx, dy) { V.cam.ox += dx; V.cam.oy += dy; V.clamp(); };
  V.clamp = function () {
    const ctr = V.toScreen(V.C / 2, V.R / 2 - .5);
    const mx = W * .5 + V.cam.s * V.R * .5, my = H * .5 + V.cam.s * V.R * .5;
    const dx = Math.max(-mx, Math.min(mx, ctr[0] - W / 2)) - (ctr[0] - W / 2), dy = Math.max(-my, Math.min(my, ctr[1] - H / 2)) - (ctr[1] - H / 2);
    V.cam.ox += dx; V.cam.oy += dy;
  };

  V.bindInput = function () {
    const pts = new Map();
    let mode = null, start = null, lastTap = 0, lastTapPos = null, pinch = null;
    cv.addEventListener('contextmenu', e => { e.preventDefault(); if (HX.Play.cancelPick) HX.Play.cancelPick(); });
    cv.addEventListener('pointerdown', e => {
      if (e.button === 2) return;
      cv.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { start = { x: e.clientX, y: e.clientY, t: performance.now() }; mode = 'tap'; }
      if (pts.size === 2) { mode = 'pinch'; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 }; }
    });
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      if (!pts.has(e.pointerId)) {
        if (e.pointerType === 'mouse') { const w = V.toWorld(e.clientX - r.left, e.clientY - r.top); V.hover = [Math.floor(w[0]), Math.floor(w[1])]; }
        return;
      }
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (mode === 'pinch' && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        V.pan(mx - pinch.mx, my - pinch.my);
        V.zoomAt(mx - r.left, my - r.top, d / pinch.d);
        pinch = { d, mx, my };
      } else if (pts.size === 1) {
        if (mode === 'tap' && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) mode = 'pan';
        if (mode === 'pan') V.pan(e.clientX - prev[0], e.clientY - prev[1]);
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (mode === 'tap' && pts.size === 0 && performance.now() - start.t < 450) {
        const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
        const now = performance.now();
        if (now - lastTap < 300 && lastTapPos && Math.hypot(sx - lastTapPos[0], sy - lastTapPos[1]) < 24 && !V.castMode) { V.fit(); lastTap = 0; if (V.onDouble) V.onDouble(); }
        else { lastTap = now; lastTapPos = [sx, sy]; const w = V.toWorld(sx, sy); if (V.onTap) V.onTap(w[0], w[1], sx, sy); }
      }
      if (pts.size === 0) mode = null;
      else if (pts.size === 1) mode = 'pan';
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') V.hover = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); V.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.pow(1.0015, -e.deltaY)); }, { passive: false });
  };

  function buildBoard(G) {
    const C = HX.Engine.cols(G.def), R = HX.Engine.rows(G.def), bw = (C + 1) * PX, bh = (R + 2) * PX;
    const b = document.createElement('canvas'); b.width = bw; b.height = bh;
    const c = b.getContext('2d');
    c.translate(.5 * PX, 1.5 * PX);
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) {
      if (G.L.road.has(`${q},${r}`) || G.deposits.has(`${q},${r}`)) continue;
      A().rr(c, q * PX + 3, r * PX + 3, PX - 6, PX - 6, 9); A().fs(c, '#121a30', '#1c2848', 1.5);
      A().circle(c, q * PX + PX / 2, r * PX + PX / 2, 1.6); A().fs(c, '#26345c');
    }
    for (const key of G.deposits) {
      const [q, r] = key.split(',').map(Number), col = HX.MINERALS[G.depMin && G.depMin[key] !== undefined ? G.depMin[key] : Math.max(0, G.def.sector - 1)].color, x = q * PX, y = r * PX;
      A().rr(c, x + 3, y + 3, PX - 6, PX - 6, 9); A().fs(c, '#141a2e', col + '88', 2);
      for (const [dx, dy, s] of [[24, 44, 1], [44, 40, .8], [34, 26, .7]]) {
        c.save(); c.translate(x + dx, y + dy); c.scale(s, s);
        c.beginPath(); c.moveTo(0, -16); c.lineTo(7, -4); c.lineTo(4, 8); c.lineTo(-4, 8); c.lineTo(-7, -4); c.closePath(); A().fs(c, col + 'cc', '#ffffff66', 1.2);
        c.restore();
      }
    }
    c.lineJoin = 'round';
    for (const P of G.L.paths) {
      c.beginPath(); P.pts.forEach(([x, y], i) => i ? c.lineTo(x * PX, y * PX) : c.moveTo(x * PX, y * PX));
      c.strokeStyle = '#1a2440'; c.lineWidth = PX - 4; c.stroke();
    }
    for (const P of G.L.paths) {
      c.beginPath(); P.pts.forEach(([x, y], i) => i ? c.lineTo(x * PX, y * PX) : c.moveTo(x * PX, y * PX));
      c.strokeStyle = '#05080f'; c.lineWidth = PX - 10; c.stroke();
    }
    G.L.paths.forEach((P, pi) => {
      for (let d = 1; d < P.len - .6; d += 1) {
        const [x, y, a] = HX.Engine.at(G, d, pi);
        c.save(); c.translate(x * PX, y * PX); c.rotate(a); c.beginPath(); c.moveTo(-5, -6); c.lineTo(2, 0); c.lineTo(-5, 6); c.lineCap = 'round'; A().fs(c, null, '#2b3a68', 2.4); c.restore();
      }
    });
    for (const P of G.L.paths) {
      const [sx, sy] = P.pts[0];
      c.save(); c.translate(sx * PX, (sy + .5) * PX); A().glow(c, 0, 0, 50, '#ff4d6d', .45); c.setLineDash([6, 5]); A().circle(c, 0, 0, 22); A().fs(c, null, '#ff4d6d', 3); c.setLineDash([]); A().circle(c, 0, 0, 11); A().fs(c, '#3a0b16', '#ff4d6d', 2); c.restore();
    }
    return b;
  }

  V.drawCore = function (G) {
    const [x, y] = G.L.core, col = G.lives <= G.maxLives * .3 ? '#ff4d6d' : '#35e0ff', t = performance.now() / 1000;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / PX, 1 / PX);
    A().glow(ctx, 0, 0, 70 + Math.sin(t * 2) * 6, col, .4);
    A().poly(ctx, 6, 30, Math.PI / 6); A().fs(ctx, '#06202a', col, 4);
    A().poly(ctx, 6, 16 * (.5 + .5 * Math.min(1, Math.max(0, G.lives / G.maxLives))), Math.PI / 6); A().fs(ctx, col);
    ctx.globalAlpha = .5; A().poly(ctx, 6, 40, Math.PI / 6 + t * .3); A().fs(ctx, null, col, 1.5);
    ctx.restore();
    const n = String(Math.max(0, Math.ceil(G.lives))), w = 34 + n.length * 13, d = .62 + w / 2 / PX;
    const lx = x + Math.cos(V.cam.a) * d, ly = y - Math.sin(V.cam.a) * d;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(-V.cam.a); ctx.scale(1 / PX, 1 / PX);
    A().rr(ctx, -w / 2, -17, w, 34, 9); A().fs(ctx, '#0a0f1dee', col, 2.5);
    ctx.save(); ctx.translate(-w / 2 + 17, 0); A().poly(ctx, 6, 9, Math.PI / 6); A().fs(ctx, null, col, 2.5); A().poly(ctx, 6, 4, Math.PI / 6); A().fs(ctx, col); ctx.restore();
    ctx.fillStyle = col; ctx.font = '800 21px "Exo 2", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(n, -w / 2 + 31, 1);
    ctx.restore();
  };

  V.addPop = function (ev) { if (HX.save && !HX.save.opt.pops && ev.key === undefined && ev.tile === undefined) return; if (V.pops.length > 40) V.pops.shift(); V.pops.push({ x: ev.x, y: ev.y, t: 0, k: ev.k, rar: ev.rar, relic: ev.relic, ingot: ev.ingot, mineral: ev.mineral, void: ev.void, key: ev.key, tile: ev.tile, tr: ev.tr, txt: ev.txt, col: ev.col }); };

  const sprites = new Map();
  function sprite(key, ext, ppu, draw) {
    const q = Math.min(4, Math.max(.25, Math.round(ppu * 8) / 8)), id = key + '|' + q + '|' + (HX.fxOff ? 0 : 1);
    let s = sprites.get(id);
    if (!s) {
      if (sprites.size > 500) sprites.clear();
      const n = Math.max(2, Math.ceil(ext * 2 * q));
      s = document.createElement('canvas'); s.width = s.height = n;
      const c = s.getContext('2d'); c.scale(n / (ext * 2), n / (ext * 2)); c.translate(ext, ext); draw(c);
      sprites.set(id, s);
    }
    return s;
  }
  function tierBadge(c, t) {
    const col = t.tier > HX.TIER_END.at ? '#ffd23f' : HX.TOWERS[t.kind].color, bw = t.tier > 9 ? 40 : 30;
    c.beginPath(); c.roundRect(-bw / 2, -10, bw, 20, 6); A().fs(c, '#0a0f1d', col, 2);
    c.fillStyle = col; c.font = '800 16px "Exo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('T' + t.tier, 0, .5);
  }
  function lvlBadge(c, n) {
    A().circle(c, 0, 0, .15 * PX); A().fs(c, '#0a0f1d', '#ffd23f', .03 * PX);
    c.fillStyle = '#ffd23f'; c.font = '800 ' + .17 * PX + 'px "Exo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 0, .01 * PX);
  }
  V.draw = function (G, dt) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    if (!G) return;
    if (boardFor !== G || boardDep !== G.deposits.size) { board = buildBoard(G); boardFor = G; boardDep = G.deposits.size; }
    const { s, a, ox, oy } = V.cam, c = Math.cos(a), n = Math.sin(a);
    ctx.setTransform(dpr * s * c, dpr * s * n, -dpr * s * n, dpr * s * c, dpr * ox, dpr * oy);
    ctx.drawImage(board, -.5, -1.5, HX.Engine.cols(G.def) + 1, HX.Engine.rows(G.def) + 2);
    V.drawCore(G);
    const tileHi = (q, r, col, w = .05) => { ctx.save(); ctx.lineWidth = w; ctx.strokeStyle = col; A().rr(ctx, q + .04, r + .04, .92, .92, .13); ctx.stroke(); ctx.restore(); };
    if (V.hover && !V.sel && HX.Engine.canBuild(G, V.hover[0], V.hover[1])) tileHi(V.hover[0], V.hover[1], 'rgba(53,224,255,.35)', .03);
    if (V.sel) tileHi(V.sel[0], V.sel[1], '#35e0ff');
    if (V.preview) {
      const { x, y, r, col } = V.preview;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col + '14'; ctx.fill(); ctx.setLineDash([.12, .09]); ctx.lineWidth = .03; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
    }
    const now = performance.now() / 1000;
    for (const key in G.tiles) {
      const tl = G.tiles[key], [q, r] = key.split(',').map(Number), col = HX.TILES[tl.k].color, rc = HX.TILE_RAR[tl.r].color;
      ctx.save(); ctx.globalAlpha = .9; A().rr(ctx, q + .06, r + .06, .88, .88, .14); ctx.fillStyle = col + '2e'; ctx.fill(); ctx.lineWidth = tl.fixed ? .07 : .045; ctx.strokeStyle = rc; ctx.stroke();
      ctx.globalAlpha = .55; ctx.beginPath(); ctx.moveTo(q + .5, r + .2); ctx.lineTo(q + .8, r + .5); ctx.lineTo(q + .5, r + .8); ctx.lineTo(q + .2, r + .5); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      if (tl.fixed) { ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(q + .82, r + .18, .07, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill(); }
      ctx.restore();
    }
    for (const k in G.towers) {
      const t = G.towers[k];
      if (t.kind !== 'stasis' || !t.active) continue;
      const r = HX.Engine.stat(G, t).range, pul = .5 + .5 * Math.sin(now * 3 + t.c);
      ctx.save(); ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(167,139,255,' + (.05 + .04 * pul).toFixed(3) + ')'; ctx.fill();
      ctx.lineWidth = .025; ctx.strokeStyle = 'rgba(167,139,255,' + (.25 + .2 * pul).toFixed(3) + ')'; ctx.stroke(); ctx.restore();
    }
    for (const k in G.towers) {
      const t = G.towers[k];
      if (G.coop && !HX.Engine.mine(G, t)) { ctx.save(); ctx.beginPath(); ctx.arc(t.x, t.y, .46, 0, Math.PI * 2); ctx.setLineDash([.09, .07]); ctx.lineWidth = .04; ctx.strokeStyle = '#ff6fd8'; ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(1 / PX, 1 / PX);
      const vt = Math.min(3, t.tier);
      const big = t.tier > 3;
      ctx.drawImage(sprite('t' + t.kind + vt + t.br + (big ? 'n' : ''), 50, dpr * V.cam.s / PX, c => A().towerBase(c, t.kind, vt, t.br, !big)), -50, -50, 100, 100);
      if (HX.TOWERS[t.kind].eco) A().turret(ctx, t.kind, vt, t.br, t.ang, t.fireT);
      else { ctx.save(); ctx.rotate((t.ang === undefined ? -Math.PI / 2 : t.ang) + Math.PI / 2); if (t.fireT > 0 && t.kind !== 'stasis') ctx.translate(0, 3); ctx.drawImage(sprite('u' + t.kind + vt + t.br, 60, dpr * V.cam.s / PX, c => A().turret(c, t.kind, vt, t.br, -Math.PI / 2, 0)), -60, -60, 120, 120); ctx.restore(); }
      if (big) { ctx.translate(0, 26); ctx.rotate(-V.cam.a); ctx.drawImage(sprite('b' + t.kind + t.tier, 24, 2 * dpr * V.cam.s / PX, c => tierBadge(c, t)), -24, -24, 48, 48); }
      ctx.restore();
      if (t.lvl > 1) { ctx.save(); ctx.translate(t.x + .3, t.y - .3); ctx.rotate(-V.cam.a); ctx.drawImage(sprite('l' + t.lvl, 16, 2 * dpr * V.cam.s / PX, c => lvlBadge(c, t.lvl)), -16 / PX, -16 / PX, 32 / PX, 32 / PX); ctx.restore(); }
    }
    for (const e of G.enemies) {
      ctx.save(); ctx.translate(e.x, e.y);
      const sc = (e.child && (e.k === 'splitter' || e.boss) ? .75 : 1) * (e.boss ? 1.1 : 1.25) / PX;
      ctx.scale(sc, sc);
      if (e.phaseT > 0) ctx.globalAlpha = .35;
      if (e.en) { A().glow(ctx, 0, 0, A().enemySize(e.k) + 26, '#ffd23f', .55 + .25 * Math.sin(now * 8)); ctx.save(); ctx.rotate(now * 2); ctx.setLineDash([5, 5]); A().circle(ctx, 0, 0, A().enemySize(e.k) + 9); A().fs(ctx, null, '#ffd23f', 2.5); ctx.restore(); }
      if (e.el) { const ec = HX.ELITE.color[e.el], es = A().enemySize(e.k) + 8; ctx.save(); ctx.rotate(now * .9); A().circle(ctx, 0, 0, es); A().fs(ctx, null, ec, 3); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(es + 9, 0); ctx.lineTo(es - 1, -5); ctx.lineTo(es - 1, 5); ctx.closePath(); A().fs(ctx, ec); } ctx.restore(); }
      if (e.slowT > 0) { ctx.save(); ctx.globalAlpha *= .7; A().circle(ctx, 0, 0, A().enemySize(e.k) + 6); A().fs(ctx, null, '#a78bff', 2.5); ctx.restore(); }
      if (e.haltT > 0) { A().circle(ctx, 0, 0, A().enemySize(e.k) + 8); A().fs(ctx, 'rgba(160,220,255,.25)', '#bfe8ff', 2); }
      if (e.shieldMax) A().enemy(ctx, e.k, { ang: e.ang, child: e.child, shield: e.shield / e.shieldMax, hit: e.hitT });
      else {
        const ext = e.boss ? 76 : 38, hit = e.hitT > 0 ? 1 : 0;
        if (e.k === 'dart') ctx.rotate(e.ang);
        ctx.drawImage(sprite('e' + e.k + (e.child ? 1 : 0) + hit, ext, dpr * V.cam.s * sc, c => A().enemy(c, e.k, { child: e.child, hit, sprite: true })), -ext, -ext, ext * 2, ext * 2);
        if (e.k === 'dart') ctx.rotate(-e.ang);
      }
      if (e.markT > 0) { A().circle(ctx, 0, 0, A().enemySize(e.k) + 10); A().fs(ctx, null, '#ff4fa3', 2); }
      ctx.restore();
    }
    for (const k in G.towers) {
      const t = G.towers[k];
      if (!t.grip || !t.grip.length) continue;
      const col = HX.TOWERS.clamp.color;
      for (const g of t.grip) {
        const e = G.enemies.find(o => o.id === g.id);
        if (!e) continue;
        const p = Math.min(1, g.t / g.d), r = A().enemySize(e.k) * 1.25 / PX + .13 - .1 * p + .03 * Math.sin(now * 18), an = Math.atan2(e.y - t.y, e.x - t.x), L = Math.max(0, Math.hypot(e.x - t.x, e.y - t.y) - r), ex = t.x + Math.cos(an) * L, ey = t.y + Math.sin(an) * L;
        ctx.save(); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(t.x + Math.cos(an) * .3, t.y + Math.sin(an) * .3); ctx.lineTo(ex, ey);
        ctx.strokeStyle = '#05070d'; ctx.lineWidth = .15; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = .07; ctx.stroke();
        ctx.translate(e.x, e.y); ctx.rotate(an);
        for (const m of [-1, 1]) { ctx.beginPath(); ctx.arc(0, 0, r, Math.PI + m * .12, Math.PI + m * (2.1 + .6 * p), m < 0); ctx.strokeStyle = '#05070d'; ctx.lineWidth = .17; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = .09; ctx.stroke(); }
        ctx.restore();
      }
    }
    const ef = HX.save ? HX.save.opt.effects : 'full', minFx = ef === 'min';
    if (!minFx) for (const p of G.proj) {
      if (p.kind === 'bolt') { ctx.save(); ctx.strokeStyle = p.color; ctx.lineWidth = .06; ctx.lineCap = 'round'; const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy) || 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - dx / d * .25, p.y - dy / d * .25); ctx.stroke(); ctx.restore(); }
      else { ctx.save(); A().circle(ctx, p.x, p.y, p.kind === 'shell' ? .09 : .06); A().fs(ctx, '#ff9a3c'); ctx.restore(); }
    }
    const light = minFx || ef === 'light' || !!(HX.Play && HX.Play.G && HX.Play.G.coop);
    for (const f of G.fx) {
      const k = f.t / f.life;
      if (light && (f.type === 'ring' || f.type === 'phase')) continue;
      if (minFx && f.type !== 'halt' && f.type !== 'target') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - k);
      if (f.type === 'beam') { ctx.strokeStyle = f.crit ? '#fff' : f.color; ctx.lineWidth = f.crit ? .07 : .04; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); }
      else if (f.type === 'boom') { ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.4 + .6 * k), 0, Math.PI * 2); if (!light) { ctx.fillStyle = f.color + '33'; ctx.fill(); } ctx.lineWidth = .05; ctx.strokeStyle = f.color; ctx.stroke(); }
      else if (f.type === 'crush') { for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + .4, r0 = .2 + .25 * k, r1 = r0 + .16 * (1 - k); ctx.beginPath(); ctx.moveTo(f.x + Math.cos(q) * r0, f.y + Math.sin(q) * r0); ctx.lineTo(f.x + Math.cos(q) * r1, f.y + Math.sin(q) * r1); ctx.lineWidth = .05; ctx.strokeStyle = f.color; ctx.stroke(); } }
      else if (f.type === 'ring') { ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.3 + .7 * k), 0, Math.PI * 2); ctx.lineWidth = f.thick ? .08 : .035; ctx.strokeStyle = f.color; ctx.stroke(); }
      else if (f.type === 'halt') { ctx.globalAlpha = .5 * (1 - k * .6); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(160,220,255,.18)'; ctx.fill(); ctx.setLineDash([.15, .1]); ctx.lineWidth = .04; ctx.strokeStyle = '#bfe8ff'; ctx.stroke(); }
      else if (f.type === 'target') { ctx.setLineDash([.12, .1]); ctx.lineWidth = .05; ctx.strokeStyle = f.color; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 - k * .3), 0, Math.PI * 2); ctx.stroke(); }
      else if (f.type === 'phase') { ctx.beginPath(); ctx.arc(f.x, f.y, .5 + k * .4, 0, Math.PI * 2); ctx.lineWidth = .04; ctx.strokeStyle = f.color; ctx.stroke(); }
      ctx.restore();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const hpMode = HX.save ? HX.save.opt.hp : 'hurt';
    if (hpMode !== 'never') for (const e of G.enemies) {
      if (hpMode === 'hurt' && e.hp >= e.max && !(e.shieldMax && e.shield < e.shieldMax)) continue;
      const [x, y] = V.toScreen(e.x, e.y), sz = (A().enemySize(e.k) * 1.25 / PX) * V.cam.s, w = Math.max(18, Math.min(60, (e.boss ? 1.1 : .5) * V.cam.s)), yy = y - sz - 8;
      ctx.fillStyle = '#05070d'; ctx.fillRect(x - w / 2, yy, w, 4);
      ctx.fillStyle = e.boss ? '#ff4fa3' : '#3dff9a'; ctx.fillRect(x - w / 2 + 1, yy + 1, (w - 2) * Math.max(0, e.hp / e.max), 2);
      if (e.shieldMax) { ctx.fillStyle = '#9fb2ff'; ctx.fillRect(x - w / 2 + 1, yy - 3, (w - 2) * e.shield / e.shieldMax, 2); }
    }
    for (let i = V.pops.length - 1; i >= 0; i--) {
      const p = V.pops[i];
      p.t += dt;
      if (p.t > 1.1) { V.pops.splice(i, 1); continue; }
      const [x, y] = V.toScreen(p.x, p.y), sz = Math.max(18, Math.min(34, V.cam.s * .45));
      ctx.globalAlpha = Math.min(1, (1.1 - p.t) * 3);
      if (p.txt) { ctx.font = '800 16px "Exo 2", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = p.col || '#fff'; ctx.fillText(p.txt, x, y - 14 - p.t * 30); ctx.globalAlpha = 1; continue; }
      const img = p.tile !== undefined ? imgOf(`t-${p.tile}-${p.tr}`, () => HX.Art.url(`t-${p.tile}-${p.tr}`, 64, cc => HX.Art.tile(cc, p.tile, p.tr), 2)) : p.key !== undefined ? imgOf('k-' + p.key, () => HX.Art.url('k-' + p.key, 64, cc => HX.Art.key(cc, p.key), 2)) : p.void ? imgOf('v', () => HX.Art.url('v', 64, cc => HX.Art.voidShard(cc), 2)) : p.mineral !== undefined ? imgOf('m-' + p.mineral, () => HX.Art.url('m-' + p.mineral, 64, cc => HX.Art.mineral(cc, p.mineral), 2)) : p.ingot !== undefined ? imgOf('i-' + p.ingot, () => HX.Art.url('i-' + p.ingot, 64, cc => HX.Art.ingot(cc, p.ingot), 2)) : p.relic ? imgOf('r-' + p.relic, () => HX.Art.url('r-' + p.relic, 64, cc => HX.Art.relic(cc, p.relic), 2)) : imgOf(`d-${p.k}-${p.rar}`, () => HX.Art.url(`d-${p.k}-${p.rar}`, 64, cc => HX.Art.dust(cc, p.k, p.rar), 2));
      ctx.globalAlpha = Math.min(1, (1.1 - p.t) * 3);
      if (img.complete) ctx.drawImage(img, x - sz / 2, y - sz / 2 - p.t * 30, sz, sz);
      ctx.globalAlpha = 1;
    }
  };
  const imgs = {};
  function imgOf(key, url) { if (!imgs[key]) { imgs[key] = new Image(); imgs[key].src = url(); } return imgs[key]; }

  V.reset = function () { V.pops = []; V.sel = null; V.preview = null; V.castMode = null; boardFor = null; };
  HX.View = V;
})();
