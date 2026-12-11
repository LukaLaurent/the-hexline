var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const A = {};
  const TAU = Math.PI * 2;
  const DARK = '#0b1226';

  function poly(c, n, r, rot = 0) {
    c.beginPath();
    for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fs(c, fill, stroke, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  A.poly = poly; A.rr = rr; A.fs = fs; A.circle = circle;

  const glows = {};
  A.glow = function (c, x, y, r, color, alpha = .5) {
    if (HX.fxOff) return;
    let g = glows[color];
    if (!g) {
      g = document.createElement('canvas'); g.width = g.height = 64;
      const gc = g.getContext('2d'), gr = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, color); gr.addColorStop(.35, color + '66'); gr.addColorStop(1, color + '00');
      gc.fillStyle = gr; gc.fillRect(0, 0, 64, 64);
      glows[color] = g;
    }
    const a = c.globalAlpha;
    c.globalAlpha = a * alpha;
    c.drawImage(g, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = a;
  };

  function base(c, col, tier, br, pips = true) {
    if (tier >= 3) A.glow(c, 0, 0, 46, col, .35);
    rr(c, -29, -29, 58, 58, 11); c.globalAlpha = 1; fs(c, '#162042');
    c.save(); c.globalAlpha = .5; rr(c, -29, -29, 58, 58, 11); fs(c, null, col, 2); c.restore();
    rr(c, -23, -23, 46, 46, 8); fs(c, '#0f1730');
    if (pips) for (let i = 0; i < tier; i++) { rr(c, -3 - (tier - 1) * 4 + i * 8, 22, 6, 3, 1.5); fs(c, col); }
    if (br) { c.beginPath(); c.moveTo(21, -27); c.lineTo(27, -21); c.lineTo(21, -15); c.lineTo(15, -21); c.closePath(); fs(c, col); }
  }
  const TURRET = {
    extractor(c, col, t) {
      poly(c, 6, 16, Math.PI / 6); fs(c, DARK, col, 3);
      c.save(); c.rotate(-performance.now() / 500);
      for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); circle(c, 0, -12 - t * .6, 2.6); fs(c, col); }
      c.restore();
      c.save(); poly(c, 6, 7, Math.PI / 6); fs(c, col); c.beginPath(); c.arc(0, 0, 3.2, Math.PI * .3, Math.PI * 1.7); fs(c, null, DARK, 2); c.restore();
    },
    miner(c, col, t) {
      poly(c, 6, 16, Math.PI / 6); fs(c, DARK, col, 3);
      c.save(); c.rotate(performance.now() / 300);
      for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); c.beginPath(); c.moveTo(0, -4); c.lineTo(4, -14 - t); c.lineTo(-4, -14 - t); c.closePath(); fs(c, col); }
      c.restore();
      c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 0); c.lineTo(0, 6); c.lineTo(-5, 0); c.closePath(); fs(c, '#fff');
    },
    vault(c, col, t) {
      poly(c, 6, 17, Math.PI / 6); fs(c, DARK, col, 3);
      c.save(); c.rotate(performance.now() / 1400); c.setLineDash([5, 4]); circle(c, 0, 0, 11 + t); fs(c, null, col, 2); c.restore();
      circle(c, 0, 0, 6.5); fs(c, null, col, 2.4);
      c.beginPath(); c.moveTo(0, -3.6); c.lineTo(3.6, 0); c.lineTo(0, 3.6); c.lineTo(-3.6, 0); c.closePath(); fs(c, col);
    },
    pulse(c, col, t, br) {
      if (br === 'prism') { poly(c, 3, 17, -Math.PI / 2); fs(c, DARK, col, 3); for (const [x, y] of [[0, -17], [-14.7, 8.5], [14.7, 8.5]]) { circle(c, x, y, 3); fs(c, col); } circle(c, 0, 0, 4); fs(c, col); return; }
      if (br === 'strobe') { rr(c, -8, -27, 5, 18, 2); fs(c, col); rr(c, 3, -27, 5, 18, 2); fs(c, col); }
      else { rr(c, -3, -24 - t * 2, 6, 15 + t * 2, 2); fs(c, col); }
      circle(c, 0, 0, 12); fs(c, DARK, col, 3); circle(c, 0, 0, 4); fs(c, col);
    },
    burst(c, col, t, br) {
      if (br === 'nova') { c.setLineDash([4, 4]); circle(c, 0, 0, 21); fs(c, null, col, 2); c.setLineDash([]); poly(c, 6, 15); fs(c, DARK, col, 3); circle(c, 0, 0, 7); fs(c, col); return; }
      if (br === 'cluster') for (const a of [-.5, 0, .5]) { c.save(); c.rotate(a); rr(c, -4, -24, 8, 12, 2); fs(c, col); c.restore(); }
      else { rr(c, -6, -23, 12, 10 + t, 3); fs(c, col); }
      poly(c, 6, 15); fs(c, DARK, col, 3); circle(c, 0, 0, 4); fs(c, col);
    },
    stasis(c, col, t, br) {
      c.save(); c.globalAlpha *= .45; circle(c, 0, 0, 20); fs(c, null, col, 1.5); c.restore();
      if (br === 'well') { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(6, -2, 7, -9, 0, -11); c.bezierCurveTo(-9, -12, -13, -2, -10, 6); c.bezierCurveTo(-6, 15, 8, 16, 14, 8); c.bezierCurveTo(18, 1, 17, -10, 10, -16); c.lineCap = 'round'; fs(c, null, col, 3); circle(c, 0, 0, 3.5); fs(c, col); return; }
      if (br === 'shatter') { for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.moveTo(0, -20); c.lineTo(5, -9); c.lineTo(0, -6); c.lineTo(-5, -9); c.closePath(); fs(c, col); c.restore(); } poly(c, 4, 9); fs(c, DARK, col, 2.5); return; }
      poly(c, 4, 15); fs(c, DARK, col, 3); poly(c, 4, 6 + t); fs(c, col);
    },
    clamp(c, col, t, br) {
      const jaws = (w, h, lw) => { c.lineCap = 'round'; c.lineJoin = 'round'; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 3, -6); c.lineTo(m * w, -h * .45); c.lineTo(m * w * .8, -h * .8); c.lineTo(m * 2.5, -h); fs(c, null, col, lw); } };
      if (br === 'hydra') { for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); jaws(7, 25, 2.8); c.restore(); } circle(c, 0, 0, 9); fs(c, DARK, col, 3); circle(c, 0, 0, 3.5); fs(c, col); return; }
      if (br === 'press') { rr(c, -3, -18, 6, 14, 1.5); fs(c, col); rr(c, -15, -22, 30, 6, 2); fs(c, col); rr(c, -15, -32, 30, 6, 2); fs(c, col); rr(c, -15, -32, 4, 16, 1.5); fs(c, col); rr(c, 11, -32, 4, 16, 1.5); fs(c, col); poly(c, 6, 13); fs(c, DARK, col, 3); circle(c, 0, 0, 4.5); fs(c, col); return; }
      jaws(10 + t, 26 + t * 2, 3 + t * .4);
      circle(c, 0, 0, 11); fs(c, DARK, col, 3); poly(c, 3, 5, -Math.PI / 2); fs(c, col);
    },
    needle(c, col, t, br) {
      if (br === 'spike') { rr(c, -2.5, -40, 5, 32, 1.5); fs(c, col); c.beginPath(); c.moveTo(-8, -14); c.lineTo(0, -20); c.lineTo(8, -14); c.closePath(); fs(c, col); }
      else if (br === 'hunter') { rr(c, -2, -32, 4, 24, 1.5); fs(c, col); }
      else { rr(c, -2, -26 - t * 3, 4, 18 + t * 3, 1.5); fs(c, col); }
      rr(c, -10, -10, 20, 20, 4); fs(c, DARK, col, 3);
      if (br === 'hunter') { circle(c, 0, 0, 6); fs(c, null, col, 1.6); c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.moveTo(0, -9); c.lineTo(0, 9); fs(c, null, col, 1.2); }
      else { circle(c, 0, 0, 3.5); fs(c, col); }
    }
  };
  A.towerBase = (c, kind, tier, br, pips) => base(c, HX.TOWERS[kind].color, tier, br, pips !== false);
  A.turret = function (c, kind, tier, br, ang = -Math.PI / 2, fire = 0) {
    const col = HX.TOWERS[kind].color;
    c.save();
    c.rotate(ang + Math.PI / 2);
    if (kind === 'vault' || kind === 'miner' || kind === 'extractor') { c.restore(); c.save(); }
    if (fire > 0 && kind !== 'stasis') c.translate(0, 3);
    TURRET[kind](c, col, tier, br);
    c.restore();
  };
  A.tower = function (c, kind, tier, br, ang = -Math.PI / 2, fire = 0) {
    const col = HX.TOWERS[kind].color;
    base(c, col, tier, br);
    c.save();
    c.rotate(ang + Math.PI / 2);
    if (kind === 'vault' || kind === 'miner' || kind === 'extractor') { c.restore(); c.save(); }
    if (fire > 0 && kind !== 'stasis') c.translate(0, 3);
    TURRET[kind](c, col, tier, br);
    c.restore();
  };

  const SH = {
    drone(c, col) { poly(c, 4, 14, Math.PI / 4); fs(c, col, '#ffd0d8', 2); poly(c, 4, 6, Math.PI / 4); fs(c, '#7a1022'); },
    dart(c, col) { c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -10); c.lineTo(-5, 0); c.lineTo(-10, 10); c.closePath(); fs(c, col, '#fff1c0', 2); },
    bulwark(c, col) { poly(c, 6, 16); fs(c, '#3a4566', col, 4); poly(c, 6, 8); fs(c, col); },
    splitter(c, col, child) { if (child) { circle(c, 0, 0, 9); fs(c, col, '#c8ffe9', 2); return; } circle(c, -5, 0, 9); fs(c, col, '#c8ffe9', 2); circle(c, 6, 0, 9); fs(c, col, '#c8ffe9', 2); },
    glider(c, col) { c.save(); c.translate(6, 8); poly(c, 4, 16); fs(c, 'rgba(0,0,0,.35)'); c.restore(); poly(c, 4, 14); fs(c, col, '#9fb2ff', 2); circle(c, 0, 0, 4); fs(c, '#5865a8'); },
    mender(c, col) { A.glow(c, 0, 0, 26, col, .35); c.beginPath(); c.moveTo(-5, -14); c.lineTo(5, -14); c.lineTo(5, -5); c.lineTo(14, -5); c.lineTo(14, 5); c.lineTo(5, 5); c.lineTo(5, 14); c.lineTo(-5, 14); c.lineTo(-5, 5); c.lineTo(-14, 5); c.lineTo(-14, -5); c.lineTo(-5, -5); c.closePath(); fs(c, col, '#efffcf', 2); },
    brute(c, col) { poly(c, 8, 21, Math.PI / 8); fs(c, col, '#ffd2c2', 3); poly(c, 8, 11, Math.PI / 8); fs(c, '#6e2410'); },
    monolith(c, col) { A.glow(c, 0, 0, 60, col, .4); poly(c, 4, 32, Math.PI / 4); fs(c, '#2a0b1d', col, 4); poly(c, 4, 18); fs(c, col); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + .35); c.beginPath(); c.moveTo(0, -46); c.lineTo(6, -38); c.lineTo(0, -32); c.lineTo(-6, -38); c.closePath(); fs(c, col); c.restore(); } },
    swarmcore(c, col) { A.glow(c, 0, 0, 56, col, .35); circle(c, 0, 0, 24); fs(c, '#2a2008', col, 4); circle(c, 0, 0, 10); fs(c, col); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); rr(c, -5, -40, 10, 10, 2); fs(c, col); c.restore(); } },
    aegis(c, col) { poly(c, 6, 28); fs(c, '#262f48', '#8f9bb8', 5); poly(c, 6, 14); fs(c, '#8f9bb8'); },
    phaser(c, col) { A.glow(c, 0, 0, 50, '#9fb2ff', .35); poly(c, 4, 28); fs(c, '#1a1f3a', col, 4); poly(c, 4, 12); fs(c, '#9fb2ff'); },
    fission(c, col, child) { A.glow(c, 0, 0, 56, col, .3); if (child) { circle(c, 0, 0, 20); fs(c, col, '#c8ffe9', 3); return; } c.beginPath(); c.arc(-3, 0, 26, Math.PI / 2, Math.PI * 1.5); c.closePath(); fs(c, col, '#c8ffe9', 3); c.beginPath(); c.arc(3, 0, 26, -Math.PI / 2, Math.PI / 2); c.closePath(); fs(c, col, '#c8ffe9', 3); circle(c, -12, 0, 5); fs(c, '#0a3a2a'); circle(c, 12, 0, 5); fs(c, '#0a3a2a'); },
    colossus(c, col) { A.glow(c, 0, 0, 64, col, .35); poly(c, 8, 34, Math.PI / 8); fs(c, '#3a1608', col, 5); c.setLineDash([6, 4]); circle(c, 0, 0, 15); fs(c, null, col, 4); c.setLineDash([]); circle(c, 0, 0, 6); fs(c, col); }
  };
  A.enemyColor = k => (HX.ENEMIES[k] || HX.BOSSES[k]).color;
  A.enemy = function (c, k, opt = {}) {
    const col = A.enemyColor(k);
    c.save();
    if (opt.ang !== undefined && (k === 'dart')) c.rotate(opt.ang);
    if (k === 'aegis' && opt.shield !== undefined) {
      if (opt.shield > 0) { A.glow(c, 0, 0, 56, '#9fb2ff', .3 + .3 * opt.shield); c.globalAlpha = .4 + .6 * opt.shield; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 40, -Math.PI * .85, -Math.PI * .15); fs(c, null, '#9fb2ff', 4); c.beginPath(); c.arc(0, 0, 40, Math.PI * .15, Math.PI * .85); fs(c, null, '#9fb2ff', 4); c.globalAlpha = 1; }
    } else if (k === 'aegis') { c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 40, -Math.PI * .85, -Math.PI * .15); fs(c, null, '#9fb2ff', 4); c.beginPath(); c.arc(0, 0, 40, Math.PI * .15, Math.PI * .85); fs(c, null, '#9fb2ff', 4); }
    SH[k](c, col, opt.child);
    if (opt.hit > 0 && opt.sprite) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-90, -90, 180, 180); }
    c.restore();
  };
  const ESIZE = { drone: 14, dart: 12, bulwark: 16, splitter: 14, glider: 14, mender: 14, brute: 21, monolith: 34, swarmcore: 30, aegis: 30, phaser: 28, fission: 28, colossus: 34 };
  A.enemySize = k => ESIZE[k];

  A.dust = function (c, k, rar) {
    const col = A.enemyColor(k), rc = HX.RARITY[rar].color;
    if (rar > 0) A.glow(c, 0, 0, 30, rc, rar === 2 ? .55 : .35);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, rc, rar ? 2.5 : 1.5);
    const pts = [[-7, 6, 4], [3, 7, 4.5], [9, 2, 3], [-2, -1, 3.5], [-9, -3, 2.5], [5, -6, 2.5]];
    for (const [x, y, r] of pts) { circle(c, x, y, r * (rar ? 1.05 : .95)); fs(c, col); }
    if (rar >= 1) { circle(c, -3, -9, 2); fs(c, '#fff'); circle(c, 10, -10, 1.5); fs(c, '#fff'); }
    if (rar === 2) { c.save(); c.translate(9, -9); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2.5 : 8; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); } c.closePath(); fs(c, '#fff6c0'); c.restore(); }
  };
  A.tile = function (c, k, rar) {
    const col = HX.TILES[k] ? HX.TILES[k].color : '#5ef0c8', rc = (HX.TILE_RAR[rar] || HX.TILE_RAR[0]).color;
    A.glow(c, 0, 0, 30, rc, rar >= 2 ? .55 : .35);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, rc, rar ? 2.5 : 1.8);
    poly(c, 6, 12, Math.PI / 6); fs(c, col + '44', col, 2.5);
    poly(c, 6, 5, Math.PI / 6); fs(c, col);
  };
  A.relic = function (c, k) {
    A.glow(c, 0, 0, 30, '#b46bff', .4);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, '#b46bff', 2.5);
    c.save(); c.scale(.36, .36); const f = HX.fxOff; HX.fxOff = true; SH[k](c, A.enemyColor(k)); HX.fxOff = f; c.restore();
  };

  A.ingot = function (c, i) {
    const col = HX.INGOTS[i].color, rc = HX.RARITY[i].color;
    if (i > 0) A.glow(c, 0, 0, 30, col, i === 2 ? .6 : .35);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, rc, i ? 2.5 : 1.5);
    const P = (x, y, z) => [(x - z) * .74, (x + z) * .36 - y + 3.5];
    const face = (pts, shade) => { c.beginPath(); pts.forEach((p, k) => { const [X, Y] = P(...p); k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); fs(c, col); if (shade) { c.fillStyle = shade; c.fill(); } c.strokeStyle = '#0b1226aa'; c.lineWidth = .9; c.stroke(); };
    const bx = 14, bz = 6.5, tx = 10.5, tz = 3.8, h = 8;
    face([[-bx, 0, bz], [bx, 0, bz], [tx, h, tz], [-tx, h, tz]], 'rgba(0,0,0,.12)');
    face([[bx, 0, bz], [bx, 0, -bz], [tx, h, -tz], [tx, h, tz]], 'rgba(0,0,0,.38)');
    face([[-tx, h, -tz], [tx, h, -tz], [tx, h, tz], [-tx, h, tz]], 'rgba(255,255,255,.32)');
    c.beginPath(); { const [a1, b1] = P(-tx + 2, h, tz - 1), [a2, b2] = P(tx - 4, h, tz - 1); c.moveTo(a1, b1); c.lineTo(a2, b2); } fs(c, null, '#ffffffcc', 1.4);
    { const [cx, cy] = P(0, h, 0); c.save(); c.translate(cx, cy); c.scale(1, .55); poly(c, 6, 3.6, Math.PI / 6); fs(c, null, '#0b122688', 1.3); c.restore(); }
    if (i === 2) { c.save(); c.translate(10, -11); c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 2.2 : 7; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); } c.closePath(); fs(c, '#fff6c0'); c.restore(); }
  };
  A.mineral = function (c, i) {
    const col = HX.MINERALS[i].color;
    A.glow(c, 0, 0, 30, col, .35);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, col, 2);
    c.beginPath(); c.moveTo(-11, -4); c.lineTo(-6, -11); c.lineTo(6, -11); c.lineTo(11, -4); c.lineTo(0, 12); c.closePath(); fs(c, col);
    c.beginPath(); c.moveTo(-11, -4); c.lineTo(11, -4); c.moveTo(-6, -11); c.lineTo(-3, -4); c.lineTo(0, 12); c.moveTo(6, -11); c.lineTo(3, -4); c.lineTo(0, 12); fs(c, null, '#ffffff88', 1.2);
  };
  A.voidShard = function (c) {
    const col = HX.VOID.color;
    A.glow(c, 0, 0, 32, col, .6);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, col, 2.5);
    c.beginPath(); c.moveTo(0, -14); c.lineTo(6, -2); c.lineTo(2, 13); c.lineTo(-5, 3); c.lineTo(-8, -6); c.closePath(); fs(c, '#2a0b3d', col, 2);
    c.beginPath(); c.moveTo(0, -14); c.lineTo(-1, 3); c.lineTo(2, 13); fs(c, null, col, 1.2);
  };
  A.key = function (c, rar) {
    const col = rar === 3 ? (() => { const g = c.createLinearGradient(-14, -14, 14, 14); ['#ff4fd8', '#35e0ff', '#ffd23f'].forEach((x, i) => g.addColorStop(i / 2, x)); return g; })() : HX.KEYS[rar].color;
    if (rar === 3) A.glow(c, 0, 0, 30, '#b46bff', .6);
    if (rar && rar < 3) A.glow(c, 0, 0, 30, col, rar >= 2 ? .6 : .35);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, col, rar ? 2.5 : 1.5);
    c.save(); c.rotate(-Math.PI / 4);
    circle(c, 0, -8, 6.5); fs(c, null, col, 3.4);
    rr(c, -1.8, -2, 3.6, 17, 1.2); fs(c, col);
    rr(c, 1.5, 8, 5, 3, 1); fs(c, col); rr(c, 1.5, 12, 4, 3, 1); fs(c, col);
    c.restore();
  };
  A.chest = function (c, rar, open = 0) {
    if (rar === 3) return A.prism(c, open);
    const col = HX.KEYS[rar].color;
    A.glow(c, 0, 4, 38, col, .25 + rar * .15 + open * .4);
    rr(c, -26, -2, 52, 28, 5); fs(c, '#141c36', col, 3);
    rr(c, -26, 8, 52, 5, 2); fs(c, col + '55');
    c.save(); c.translate(0, -2); c.rotate(-open * .5); c.translate(0, 2);
    c.beginPath(); c.moveTo(-26, -2); c.lineTo(-26, -12); c.quadraticCurveTo(0, -26, 26, -12); c.lineTo(26, -2); c.closePath(); fs(c, '#1b2546', col, 3);
    c.restore();
    rr(c, -6, -6, 12, 14, 3); fs(c, col); circle(c, 0, 0, 2.2); fs(c, DARK);
    if (rar === 2) for (const [x, y] of [[-20, -22], [22, -20], [0, -30]]) { c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 1.8 : 5; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); } c.closePath(); fs(c, '#fff6c0'); c.restore(); }
  };
  A.prism = function (c, open) {
    const g = c.createLinearGradient(-28, -28, 28, 28);
    ['#ff4fd8', '#9a6bff', '#35e0ff', '#3dff9a', '#ffd23f'].forEach((x, i) => g.addColorStop(i / 4, x));
    A.glow(c, 0, 2, 44, '#b46bff', .45 + open * .4);
    rr(c, -27, -2, 54, 29, 6); c.fillStyle = '#150f2c'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = g; c.stroke();
    c.save(); c.globalAlpha = .35; rr(c, -27, 9, 54, 5, 2); c.fillStyle = g; c.fill(); c.restore();
    c.save(); c.translate(0, -2); c.rotate(-open * .5); c.translate(0, 2);
    c.beginPath(); c.moveTo(-27, -2); c.lineTo(-27, -12); c.quadraticCurveTo(0, -28, 27, -12); c.lineTo(27, -2); c.closePath(); c.fillStyle = '#211744'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = g; c.stroke();
    c.restore();
    c.save(); c.translate(0, 3); c.beginPath(); c.moveTo(0, -10); c.lineTo(8, -2); c.lineTo(0, 10); c.lineTo(-8, -2); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.moveTo(-8, -2); c.lineTo(8, -2); c.moveTo(0, -10); c.lineTo(0, 10); c.globalAlpha = .5; c.stroke(); c.restore();
    for (const [x, y, z] of [[-21, -24, 4.5], [22, -23, 3.5]]) { c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? z * .3 : z; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); } c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  };
  A.gem = function (c, kind) {
    const col = kind === 'credits' ? '#5ef0c8' : '#ffd23f';
    A.glow(c, 0, 0, 32, col, .55);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, col, 2.5);
    poly(c, 6, 15, Math.PI / 6); fs(c, col + '44', col, 2.5);
    poly(c, 6, 8, Math.PI / 6); fs(c, col + '99');
    c.fillStyle = '#0a0f1d'; c.font = '900 11px "Exo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('x2', 0, 1);
  };
  A.core = function (c, k) {
    if (k === 'prime') {
      A.glow(c, 0, 0, 38, '#ffffff', .55);
      rr(c, -20, -20, 40, 40, 10); fs(c, DARK, '#ffffff', 2.5);
      HX.ATTACK_KINDS.forEach((x, i) => { c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); circle(c, 0, -11, 4.2); fs(c, HX.TOWERS[x].color); c.restore(); });
      c.save(); c.rotate(Math.PI / 6); poly(c, 6, 9); fs(c, '#ffffff33', '#ffffff', 2); c.restore();
      circle(c, 0, 0, 3.2); fs(c, '#fff');
      return;
    }
    const col = HX.TOWERS[k].color;
    A.glow(c, 0, 0, 34, col, .6);
    rr(c, -20, -20, 40, 40, 10); fs(c, DARK, col, 2.5);
    c.save(); c.rotate(Math.PI / 6); poly(c, 6, 15); fs(c, col + '33', col, 2.5); c.restore();
    poly(c, 4, 8); fs(c, col);
    circle(c, 0, 0, 2.6); fs(c, '#fff');
  };
  const cache = {};
  A.url = function (key, size, draw, scale = 1) {
    const id = key + '|' + size;
    if (cache[id]) return cache[id];
    const cv = document.createElement('canvas'), d = 2;
    cv.width = cv.height = size * d;
    const c = cv.getContext('2d');
    c.scale(d * size / 100 * scale, d * size / 100 * scale);
    c.translate(50 / scale, 50 / scale);
    draw(c);
    return cache[id] = cv.toDataURL();
  };
  A.img = (key, size, draw, scale, cls = '') => `<img class="ic ${cls}" alt="" src="${A.url(key, size, draw, scale)}" width="${size}" height="${size}">`;
  A.towerImg = (kind, tier = 1, br = null, size = 48) => A.img(`t-${kind}-${tier}-${br}`, size, c => A.tower(c, kind, tier, br), 1.4);
  A.enemyImg = (k, size = 40) => A.img(`e-${k}`, size, c => A.enemy(c, k), HX.BOSSES[k] ? .9 : 2);
  A.dustImg = (k, rar, size = 36) => A.img(`d-${k}-${rar}`, size, c => A.dust(c, k, rar), 2);
  A.relicImg = (k, size = 36) => A.img(`r-${k}`, size, c => A.relic(c, k), 2);
  A.ingotImg = (i, size = 36) => A.img(`i-${i}`, size, c => A.ingot(c, i), 2);
  A.mineralImg = (i, size = 36) => A.img(`m-${i}`, size, c => A.mineral(c, i), 2);
  A.voidImg = (size = 36) => A.img('v', size, c => A.voidShard(c), 2);
  A.keyImg = (r, size = 36) => A.img(`k-${r}`, size, c => A.key(c, r), 2);
  A.chestImg = (r, size = 72, open = 0) => A.img(`c-${r}-${open}`, size, c => A.chest(c, r, open), 1.4);
  A.coreImg = (k, size = 36) => A.img(`co-${k}`, size, c => A.core(c, k), 2);
  A.gemImg = (k, size = 36) => A.img(`g-${k}`, size, c => A.gem(c, k), 2);

  HX.Art = A;
})();
