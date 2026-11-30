const NS = 'http://www.w3.org/2000/svg';
const K = {
  bg: '#0a0f1d', tile: '#121a30', tileE: '#1c2848', road: '#05080f', roadE: '#1a2440', text: '#e8eeff', mute: '#7f8bb0', panel: '#111933', panelE: '#25335a',
  pulse: '#35e0ff', burst: '#ff9a3c', stasis: '#a78bff', needle: '#ff4fa3', core: '#35e0ff', coin: '#ffd23f', star: '#ffd23f', gem: '#5ef0c8', red: '#ff4d6d', green: '#3dff9a'
};
const DEFS = new Map();
function gR(c, op = .75) {
  const id = 'r' + c.slice(1) + String(op).replace('.', '');
  if (!DEFS.has(id)) DEFS.set(id, `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".5" stop-color="${c}" stop-opacity="${op * .3}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
  return `url(#${id})`;
}
const at = o => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
const R = (x, y, w, h, o = {}) => `<rect ${at({ x, y, width: w, height: h, ...o })}/>`;
const Ci = (x, y, r, o = {}) => `<circle ${at({ cx: x, cy: y, r, ...o })}/>`;
const Pa = (d, o = {}) => `<path ${at({ d, ...o })}/>`;
const Tx = (x, y, s, size = 20, o = {}) => `<text ${at({ x, y, 'font-family': 'Exo 2', 'font-size': size, fill: K.text, 'font-weight': 600, ...o })}>${s}</text>`;
const G = (x, y, inner, rot = 0, sc = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">${inner}</g>`;
const glow = (x, y, r, c, op) => Ci(x, y, r, { fill: gR(c, op) });
function poly(n, r, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; pts.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`); }
  return 'M' + pts.join(' L') + 'Z';
}
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

function base(col, tier, branch) {
  let s = R(-29, -29, 58, 58, { rx: 11, fill: '#162042', stroke: col, 'stroke-opacity': .45, 'stroke-width': 2 });
  s += R(-23, -23, 46, 46, { rx: 8, fill: '#0f1730' });
  for (let i = 0; i < tier; i++) s += R(-11 + i * 8 - (tier - 1) * 4 + 4, 22, 6, 3, { rx: 1.5, fill: col });
  if (branch) s += Pa('M21 -27 L27 -21 L21 -15 L15 -21Z', { fill: col });
  if (tier >= 3) s = glow(0, 0, 44, col, .28) + s;
  return s;
}
const TURRET = {
  pulse: (c, t, b) => {
    const ring = Ci(0, 0, 12, { fill: '#0b1226', stroke: c, 'stroke-width': 3 }) + Ci(0, 0, 4, { fill: c });
    if (b === 'prism') return Pa(poly(3, 17, -Math.PI / 2), { fill: '#0b1226', stroke: c, 'stroke-width': 3 }) + Ci(0, -17, 3, { fill: c }) + Ci(-14.7, 8.5, 3, { fill: c }) + Ci(14.7, 8.5, 3, { fill: c }) + Ci(0, 0, 4, { fill: c });
    if (b === 'strobe') return R(-8, -27, 5, 18, { rx: 2, fill: c }) + R(3, -27, 5, 18, { rx: 2, fill: c }) + R(-2.5, -24, 5, 14, { rx: 2, fill: c, opacity: .6 }) + ring;
    return R(-3, -24 - t * 2, 6, 15 + t * 2, { rx: 2, fill: c }) + ring;
  },
  burst: (c, t, b) => {
    const hex = Pa(poly(6, 15), { fill: '#0b1226', stroke: c, 'stroke-width': 3 });
    if (b === 'nova') return Ci(0, 0, 21, { fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-dasharray': '4 4' }) + hex + Ci(0, 0, 7, { fill: c });
    if (b === 'cluster') return [-28, 0, 28].map(a => G(0, 0, R(-4, -24, 8, 12, { rx: 2, fill: c }), a)).join('') + hex + Ci(0, 0, 4, { fill: c });
    return R(-6, -23, 12, 10 + t, { rx: 3, fill: c }) + hex + Ci(0, 0, 4, { fill: c });
  },
  stasis: (c, t, b) => {
    let s = Ci(0, 0, 20, { fill: 'none', stroke: c, 'stroke-width': 1.5, opacity: .45 });
    if (b === 'well') return s + Pa('M0 0 C6 -2 7 -9 0 -11 C-9 -12 -13 -2 -10 6 C-6 15 8 16 14 8 C18 1 17 -10 10 -16', { fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }) + Ci(0, 0, 3.5, { fill: c });
    if (b === 'shatter') return s + [0, 120, 240].map(a => G(0, 0, Pa('M0 -20 L5 -9 L0 -6 L-5 -9Z', { fill: c }), a)).join('') + Pa(poly(4, 9), { fill: '#0b1226', stroke: c, 'stroke-width': 2.5 });
    return s + Pa(poly(4, 15), { fill: '#0b1226', stroke: c, 'stroke-width': 3 }) + Pa(poly(4, 6 + t), { fill: c });
  },
  needle: (c, t, b) => {
    const body = R(-10, -10, 20, 20, { rx: 4, fill: '#0b1226', stroke: c, 'stroke-width': 3 });
    if (b === 'hunter') return R(-2, -32, 4, 24, { rx: 1.5, fill: c }) + body + Ci(0, 0, 6, { fill: 'none', stroke: c, 'stroke-width': 1.6 }) + Pa('M-9 0 L9 0 M0 -9 L0 9', { stroke: c, 'stroke-width': 1.2 });
    if (b === 'spike') return R(-2.5, -40, 5, 32, { rx: 1.5, fill: c }) + Pa('M-8 -14 L0 -20 L8 -14Z', { fill: c }) + body + Ci(0, 0, 3.5, { fill: c });
    return R(-2, -26 - t * 3, 4, 18 + t * 3, { rx: 1.5, fill: c }) + body + Ci(0, 0, 3.5, { fill: c });
  }
};
function tower(kind, tier = 1, branch = null, ang = 0) {
  const c = K[kind];
  return base(c, tier, branch) + G(0, 0, TURRET[kind](c, tier, branch), ang);
}

const ENEMY = {
  drone: { c: '#ff4d6d', r: 11, d: c => Pa(poly(4, 14, Math.PI / 4), { fill: c, stroke: '#ffd0d8', 'stroke-width': 2 }) + Pa(poly(4, 6, Math.PI / 4), { fill: '#7a1022' }) },
  dart: { c: '#ffc93c', r: 10, d: c => Pa('M14 0 L-10 -10 L-5 0 L-10 10Z', { fill: c, stroke: '#fff1c0', 'stroke-width': 2 }) },
  bulwark: { c: '#8f9bb8', r: 14, d: c => Pa(poly(6, 16), { fill: '#3a4566', stroke: c, 'stroke-width': 4 }) + Pa(poly(6, 8), { fill: c }) },
  splitter: { c: '#33e0a0', r: 12, d: c => Ci(-5, 0, 9, { fill: c, stroke: '#c8ffe9', 'stroke-width': 2 }) + Ci(6, 0, 9, { fill: c, stroke: '#c8ffe9', 'stroke-width': 2 }) },
  glider: { c: '#f4f6ff', r: 11, d: c => Pa(poly(4, 16), { fill: 'rgba(0,0,0,.35)', transform: 'translate(6,8)' }) + Pa(poly(4, 14), { fill: c, stroke: '#9fb2ff', 'stroke-width': 2 }) + Ci(0, 0, 4, { fill: '#5865a8' }) },
  mender: { c: '#b8ff3c', r: 11, d: c => glow(0, 0, 26, c, .35) + Pa('M-5 -14 H5 V-5 H14 V5 H5 V14 H-5 V5 H-14 V-5 H-5Z', { fill: c, stroke: '#efffcf', 'stroke-width': 2 }) },
  brute: { c: '#ff6b3d', r: 17, d: c => Pa(poly(8, 21, Math.PI / 8), { fill: c, stroke: '#ffd2c2', 'stroke-width': 3 }) + Pa(poly(8, 11, Math.PI / 8), { fill: '#6e2410' }) },
  monolith: { c: '#ff2e88', r: 26, d: c => glow(0, 0, 60, c, .4) + Pa(poly(4, 32, Math.PI / 4), { fill: '#2a0b1d', stroke: c, 'stroke-width': 4 }) + Pa(poly(4, 18, 0), { fill: c }) + [0, 90, 180, 270].map(a => G(0, 0, Pa('M0 -46 L6 -38 L0 -32 L-6 -38Z', { fill: c }), a + 20)).join('') }
};
function enemy(kind, x, y, ang = 0, hp = null, sc = 1) {
  const e = ENEMY[kind];
  let s = G(x, y, e.d(e.c), ang, sc);
  if (hp !== null) {
    const w = kind === 'monolith' ? 70 : 28, yy = y - e.r * sc - 14 - (kind === 'monolith' ? 16 : 0);
    s += R(x - w / 2, yy, w, 5, { rx: 2.5, fill: '#05070d' }) + R(x - w / 2 + 1, yy + 1, (w - 2) * hp, 3, { rx: 1.5, fill: kind === 'monolith' ? K.needle : K.green });
  }
  return s;
}

const ICON = {
  core: (x, y, s = 1, c = K.core) => G(x, y, Pa(poly(6, 11, Math.PI / 6), { fill: 'none', stroke: c, 'stroke-width': 2.6 }) + Pa(poly(6, 5, Math.PI / 6), { fill: c }), 0, s),
  coin: (x, y, s = 1) => G(x, y, Ci(0, 0, 10, { fill: 'none', stroke: K.coin, 'stroke-width': 2.6 }) + Pa(poly(4, 5), { fill: K.coin }), 0, s),
  star: (x, y, s = 1, on = true) => G(x, y, Pa('M0 -11 L3.2 -3.5 L11 -3.4 L5 1.8 L7 10 L0 5.4 L-7 10 L-5 1.8 L-11 -3.4 L-3.2 -3.5Z', on ? { fill: K.star } : { fill: 'none', stroke: '#3d4a72', 'stroke-width': 2 }), 0, s),
  gem: (x, y, s = 1) => G(x, y, Pa('M-10 -3 L-5 -9 L5 -9 L10 -3 L0 10Z', { fill: 'none', stroke: K.gem, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }) + Pa('M-10 -3 L10 -3', { stroke: K.gem, 'stroke-width': 1.6 }), 0, s),
  wave: (x, y, s = 1) => G(x, y, Pa('M-11 4 L-5 -4 L0 2 L5 -6 L11 0', { fill: 'none', stroke: K.text, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), 0, s),
  pause: (x, y, s = 1) => G(x, y, R(-7, -9, 5, 18, { rx: 1.5, fill: K.text }) + R(2, -9, 5, 18, { rx: 1.5, fill: K.text }), 0, s),
  barrage: (x, y, s = 1, c = K.burst) => G(x, y, Ci(0, 0, 12, { fill: 'none', stroke: c, 'stroke-width': 2.4 }) + Pa('M0 -17 V-7 M0 7 V17 M-17 0 H-7 M7 0 H17', { stroke: c, 'stroke-width': 2.4 }) + Ci(0, 0, 3.5, { fill: c }), 0, s),
  halt: (x, y, s = 1, c = K.stasis) => G(x, y, [0, 60, 120].map(a => G(0, 0, Pa('M0 -15 V15 M-4 -11 L0 -7 L4 -11 M-4 11 L0 7 L4 11', { fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }), a)).join(''), 0, s),
  harvest: (x, y, s = 1, c = K.coin) => G(x, y, Ci(-4, 3, 9, { fill: 'none', stroke: c, 'stroke-width': 2.4 }) + Ci(5, -4, 9, { fill: '#0b1226', stroke: c, 'stroke-width': 2.4 }) + Pa('M5 -8 V0 M1 -4 H9', { stroke: c, 'stroke-width': 2 }), 0, s),
  map: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-12 -8 L-4 -11 L4 -8 L12 -11 V9 L4 12 L-4 9 L-12 12Z M-4 -11 V9 M4 -8 V12', { fill: 'none', stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }), 0, s),
  up: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-10 2 L0 -9 L10 2 M-10 11 L0 0 L10 11', { fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), 0, s),
  daily: (x, y, s = 1, c = K.text) => G(x, y, R(-11, -9, 22, 20, { rx: 4, fill: 'none', stroke: c, 'stroke-width': 2.2 }) + Pa('M-11 -3 H11 M-5 -13 V-6 M5 -13 V-6 M-5 5 L-1 8 L6 1', { fill: 'none', stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round' }), 0, s),
  shop: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-12 -4 L-9 -11 H9 L12 -4 Z M-10 -4 V11 H10 V-4 M-4 11 V3 H4 V11', { fill: 'none', stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }), 0, s),
  gear: (x, y, s = 1, c = K.text) => G(x, y, Ci(0, 0, 5, { fill: 'none', stroke: c, 'stroke-width': 2.2 }) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => G(0, 0, R(-2, -13, 4, 5, { rx: 1, fill: c }), a)).join('') + Ci(0, 0, 10, { fill: 'none', stroke: c, 'stroke-width': 2.2 }), 0, s),
  lock: (x, y, s = 1, c = '#4a5781') => G(x, y, Pa('M-5 -2 V-7 A5 5 0 0 1 5 -7 V-2', { fill: 'none', stroke: c, 'stroke-width': 2.4 }) + R(-8, -3, 16, 12, { rx: 2.5, fill: c }), 0, s),
  tv: (x, y, s = 1, c = K.gem) => G(x, y, R(-13, -9, 26, 18, { rx: 4, fill: 'none', stroke: c, 'stroke-width': 2.4 }) + Pa('M-3 -4 L5 0 L-3 4Z', { fill: c }), 0, s),
  inf: (x, y, s = 1, c = K.text) => G(x, y, Pa('M0 0 C-4 -7 -13 -7 -13 0 C-13 7 -4 7 0 0 C4 -7 13 -7 13 0 C13 7 4 7 0 0Z', { fill: 'none', stroke: c, 'stroke-width': 2.4 }), 0, s),
  check: (x, y, s = 1, c = K.green) => G(x, y, Pa('M-7 0 L-2 5 L8 -6', { fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), 0, s)
};

K.credit = '#5ef0c8';
const RAR = { c: ['Common', '#b9c3dc'], r: ['Rare', '#4da3ff'], e: ['Epic', '#b46bff'], l: ['Legendary', '#ffd23f'] };
Object.assign(ENEMY, {
  swarmcore: { c: '#ffc93c', r: 24, d: c => glow(0, 0, 56, c, .35) + Ci(0, 0, 24, { fill: '#2a2008', stroke: c, 'stroke-width': 4 }) + Ci(0, 0, 10, { fill: c }) + [0, 60, 120, 180, 240, 300].map(a => G(0, 0, R(-5, -40, 10, 10, { rx: 2, fill: c }), a)).join('') },
  aegis: { c: '#8f9bb8', r: 26, d: c => glow(0, 0, 56, '#9fb2ff', .3) + Pa(poly(6, 28), { fill: '#262f48', stroke: c, 'stroke-width': 5 }) + Pa(poly(6, 14), { fill: c }) + Pa('M-34 -18 A40 40 0 0 1 34 -18', { fill: 'none', stroke: '#9fb2ff', 'stroke-width': 4, 'stroke-linecap': 'round' }) + Pa('M-34 18 A40 40 0 0 0 34 18', { fill: 'none', stroke: '#9fb2ff', 'stroke-width': 4, 'stroke-linecap': 'round' }) },
  phaser: { c: '#f4f6ff', r: 24, d: c => Pa(poly(4, 28), { fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-dasharray': '5 5', transform: 'translate(-14,10)', opacity: .5 }) + glow(0, 0, 50, '#9fb2ff', .35) + Pa(poly(4, 28), { fill: '#1a1f3a', stroke: c, 'stroke-width': 4 }) + Pa(poly(4, 12), { fill: '#9fb2ff' }) },
  fission: { c: '#33e0a0', r: 26, d: c => glow(0, 0, 56, c, .3) + Pa('M-3 -26 A26 26 0 0 0 -3 26Z', { fill: c, stroke: '#c8ffe9', 'stroke-width': 3 }) + Pa('M3 -26 A26 26 0 0 1 3 26Z', { fill: c, stroke: '#c8ffe9', 'stroke-width': 3 }) + Ci(-12, 0, 5, { fill: '#0a3a2a' }) + Ci(12, 0, 5, { fill: '#0a3a2a' }) },
  colossus: { c: '#ff6b3d', r: 30, d: c => glow(0, 0, 64, c, .35) + Pa(poly(8, 34, Math.PI / 8), { fill: '#3a1608', stroke: c, 'stroke-width': 5 }) + Ci(0, 0, 15, { fill: 'none', stroke: c, 'stroke-width': 4, 'stroke-dasharray': '6 4' }) + Ci(0, 0, 6, { fill: c }) }
});
const SHAPE = { drone: s => Pa(poly(4, s, Math.PI / 4)), dart: s => Pa(`M${s} 0 L${-s * .8} ${-s * .8} L${-s * .4} 0 L${-s * .8} ${s * .8}Z`), bulwark: s => Pa(poly(6, s)), splitter: s => Ci(0, 0, s * .85), glider: s => Pa(poly(4, s)), mender: s => Pa(`M${-s * .35} ${-s} H${s * .35} V${-s * .35} H${s} V${s * .35} H${s * .35} V${s} H${-s * .35} V${s * .35} H${-s} V${-s * .35} H${-s * .35}Z`), brute: s => Pa(poly(8, s, Math.PI / 8)) };
function matIcon(src, rar, x = 0, y = 0, sc = 1) {
  const col = RAR[rar][1], ec = ENEMY[src] ? ENEMY[src].c : col;
  let s = glow(0, 0, 26, col, rar === 'c' ? .12 : .35) + R(-20, -20, 40, 40, { rx: 10, fill: '#0b1226', stroke: col, 'stroke-width': rar === 'c' ? 1.5 : 2.5 });
  if (rar === 'l') s += Pa(poly(6, 13, Math.PI / 6), { fill: 'none', stroke: col, 'stroke-width': 3 }) + Pa(poly(3, 7, -Math.PI / 2), { fill: col });
  else if (rar === 'e') s += G(0, 0, ENEMY[src].d(ENEMY[src].c), 0, .36);
  else { const sh = SHAPE[src](rar === 'r' ? 10 : 9).replace('<path ', `<path fill="${rar === 'r' ? ec : 'none'}" stroke="${rar === 'r' ? '#fff' : ec}" stroke-width="${rar === 'r' ? 1.5 : 2.4}" `).replace('<circle ', `<circle fill="${rar === 'r' ? ec : 'none'}" stroke="${rar === 'r' ? '#fff' : ec}" stroke-width="${rar === 'r' ? 1.5 : 2.4}" `); s += sh; if (rar === 'r') s += Ci(10, -10, 3, { fill: '#fff' }); }
  return G(x, y, s, 0, sc);
}
const MATS = {
  drone: [['Scrap', 'Drone chip']], dart: [['Filament', 'Thruster']], bulwark: [['Plating', 'Alloy core']], splitter: [['Gel bead', 'Twin nucleus']],
  glider: [['Vane', 'Gyro']], mender: [['Nanite', 'Repair matrix']], brute: [['Ballast', 'Engine block']]
};
const BOSSES = [['monolith', 'Monolith', 'Monolith shard'], ['swarmcore', 'Swarmcore', 'Swarm heart'], ['aegis', 'Aegis', 'Aegis plate'], ['phaser', 'Phaser', 'Phase coil'], ['fission', 'Fission', 'Fission core'], ['colossus', 'Colossus', 'Colossus gear']];
Object.assign(ICON, {
  credit: (x, y, s = 1, c = K.credit) => G(x, y, Pa(poly(6, 11, Math.PI / 6), { fill: 'none', stroke: c, 'stroke-width': 2.6 }) + Pa('M3 -4 A5 5 0 1 0 3 4', { fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }), 0, s),
  bag: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-11 -4 L-8 11 H8 L11 -4Z M-6 -4 V-7 A6 6 0 0 1 6 -7 V-4', { fill: 'none', stroke: c, 'stroke-width': 2.3, 'stroke-linejoin': 'round' }), 0, s),
  plus: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-8 0 H8 M0 -8 V8', { stroke: c, 'stroke-width': 2.8, 'stroke-linecap': 'round' }), 0, s),
  minus: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-8 0 H8', { stroke: c, 'stroke-width': 2.8, 'stroke-linecap': 'round' }), 0, s),
  fit: (x, y, s = 1, c = K.text) => G(x, y, Pa('M-10 -4 V-10 H-4 M4 -10 H10 V-4 M10 4 V10 H4 M-4 10 H-10 V4', { fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }), 0, s),
  lab: (x, y, s = 1, c = K.text) => G(x, y, Ci(0, -8, 4, { fill: 'none', stroke: c, 'stroke-width': 2.2 }) + Ci(-9, 7, 4, { fill: 'none', stroke: c, 'stroke-width': 2.2 }) + Ci(9, 7, 4, { fill: 'none', stroke: c, 'stroke-width': 2.2 }) + Pa('M-2 -4 L-7 4 M2 -4 L7 4 M-5 7 H5', { stroke: c, 'stroke-width': 2.2 }), 0, s),
  mats: (x, y, s = 1, c = K.text) => G(x, y, Pa(poly(6, 6, Math.PI / 6), { fill: 'none', stroke: c, 'stroke-width': 2.2, transform: 'translate(-6,-5)' }) + Pa(poly(4, 6, Math.PI / 4), { fill: 'none', stroke: c, 'stroke-width': 2.2, transform: 'translate(7,-5)' }) + Ci(0, 7, 5.5, { fill: 'none', stroke: c, 'stroke-width': 2.2 }), 0, s),
  pinch: (x, y, s = 1, c = K.text) => G(x, y, Ci(-8, -8, 6, { fill: 'none', stroke: c, 'stroke-width': 2.4 }) + Ci(8, 8, 6, { fill: 'none', stroke: c, 'stroke-width': 2.4 }) + Pa('M-20 -20 L-14 -14 M20 20 L14 14 M-20 -20 H-15 M-20 -20 V-15 M20 20 H15 M20 20 V15', { stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round' }), 0, s)
});
