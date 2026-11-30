const INK = '#3a2a1d';
const C = {
  wood: '#b67c45', woodD: '#86552c', stone: '#cfc6b4', stoneB: '#aaa190', red: '#e0574f', blue: '#4f86d9',
  purple: '#9a63e0', green: '#5fae4c', gold: '#f4c542', skin: '#f2c9a0', moss: '#b8c3a0', grey: '#8d8f99'
};
const DEFS = new Map();

function hx(c) { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
function mix(a, b, t) { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const L = (c, t) => mix(c, '#ffffff', t);
const D = (c, t) => mix(c, '#000000', t);

function gH(c) {
  const id = 'h' + c.slice(1);
  if (!DEFS.has(id)) DEFS.set(id, `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${L(c, .25)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${D(c, .22)}"/></linearGradient>`);
  return `url(#${id})`;
}
function gV(c) {
  const id = 'v' + c.slice(1);
  if (!DEFS.has(id)) DEFS.set(id, `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${L(c, .18)}"/><stop offset="1" stop-color="${D(c, .14)}"/></linearGradient>`);
  return `url(#${id})`;
}
function gR(c) {
  const id = 'r' + c.slice(1);
  if (!DEFS.has(id)) DEFS.set(id, `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".45" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
  return `url(#${id})`;
}
function defsSvg() { return [...DEFS.values()].join(''); }

const p = (d, fill, cls = 'o') => `<path d="${d}" fill="${fill}" class="${cls}"/>`;
const ln = (d, col, w = 2) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circ = (x, y, r, fill, cls = 'o') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" class="${cls}"/>`;
const ell = (x, y, rx, ry, fill, cls = 'o') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" class="${cls}"/>`;
const rect = (x, y, w, h, fill, rx = 0, cls = 'o') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" class="${cls}"/>`;
const shadow = (rx, y = 2) => `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${rx * .32}" fill="rgba(40,30,10,.25)"/>`;
const glow = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${gR(c)}"/>`;

function cyl(r, h, y0, col) {
  const ry = r * .32, t = y0 - h;
  return p(`M${-r} ${t} A${r} ${ry} 0 0 0 ${r} ${t} L${r} ${y0} A${r} ${ry} 0 0 1 ${-r} ${y0} Z`, gH(col)) + ell(0, t, r, ry, L(col, .2));
}
function bricks(r, h, y0, col) {
  const ry = r * .32;
  let s = '';
  for (let j = 1; j <= 3; j++) {
    const y = y0 - h * j / 4;
    if (y - y0 > -6) continue;
    s += ln(`M${-r} ${y} A${r} ${ry} 0 0 0 ${r} ${y}`, D(col, .22), 1.2);
    const off = j % 2 ? -r * .45 : r * .15;
    s += ln(`M${off} ${y + ry - 1} l0 ${h / 4 - 2}`, D(col, .22), 1.2);
    s += ln(`M${off + r * .6} ${y + ry * .7} l0 ${h / 4 - 3}`, D(col, .22), 1.2);
  }
  return `<g opacity=".7">${s}</g>`;
}
function box(w, h, y0, col, d = w * .28) {
  return rect(-w / 2, y0 - h - d, w, d, L(col, .2)) + rect(-w / 2, y0 - h, w, h, gH(col));
}
function cone(r, h, y, col) {
  return p(`M${-r} ${y} L0 ${y - h} L${r} ${y} A${r} ${r * .3} 0 0 1 ${-r} ${y} Z`, gH(col)) +
    ln(`M${-r * .5} ${y - h * .5 + 2} L0 ${y - h + 4}`, L(col, .45), 2);
}
function pyr(w, h, y, col) {
  return p(`M${-w / 2} ${y} L${-w * .18} ${y - h} L${w * .18} ${y - h} L${w / 2} ${y} Z`, gH(col)) +
    p(`M${-w / 2 - 2} ${y - 3} L${w / 2 + 2} ${y - 3} L${w / 2 + 2} ${y + 3} L${-w / 2 - 2} ${y + 3} Z`, D(col, .15));
}
function dome(r, y, col) {
  return p(`M${-r} ${y} A${r} ${r} 0 0 1 ${r} ${y} A${r} ${r * .3} 0 0 1 ${-r} ${y} Z`, gH(col));
}
function flag(x, y, h, col) {
  return ln(`M${x} ${y} L${x} ${y - h}`, '#5a3a22', 2.5) + p(`M${x} ${y - h} L${x + 17} ${y - h + 5} L${x} ${y - h + 11} Z`, col);
}
function win(x, y, w = 9, h = 13, col = '#3b2b3a') {
  return p(`M${x - w / 2} ${y + h} L${x - w / 2} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2} L${x + w / 2} ${y + h} Z`, col);
}
function crenels(r, y, col) {
  let s = '';
  for (let i = -2; i <= 2; i++) s += rect(i * r * .38 - 4.5, y - 7 + Math.abs(i) * -1.5, 9, 9, L(col, .1), 1);
  return s;
}
function fig(x, y, hood, bow = true) {
  return `<g transform="translate(${x},${y})">` + p('M-6 0 Q-7 -10 0 -12 Q7 -10 6 0Z', hood) + circ(0, -14, 5.5, C.skin) +
    p('M-6.5 -14 Q0 -25 6.5 -14 Q0 -18 -6.5 -14Z', hood) + (bow ? ln('M7 -21 Q13 -12 7 -3', '#6b4423', 2) : '') + '</g>';
}
function leaves(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">` + ell(-4, 0, 5, 3, C.green) + ell(4, -2, 5, 3, L(C.green, .1)) + ell(0, 3, 4, 2.6, D(C.green, .1)) + '</g>';
}

function archer(t = 1, b) {
  let s = shadow(38);
  if (t === 1) {
    s += rect(-25, -46, 7, 46, gH(C.wood)) + rect(18, -46, 7, 46, gH(C.wood));
    s += ln('M-20 -6 L20 -38 M20 -6 L-20 -38', C.woodD, 3);
    s += box(64, 9, -44, C.wood, 14) + fig(0, -58, C.green);
    s += rect(-32, -61, 64, 5, C.woodD, 1);
    s += ln('M-28 -60 L-28 -82 M28 -60 L28 -82', C.woodD, 3) + pyr(78, 26, -80, C.red);
    return s;
  }
  if (t === 2) {
    s += cyl(26, 38, 0, C.stone) + bricks(26, 38, 0, C.stone) + win(0, -26);
    s += box(70, 8, -38, C.wood, 16) + fig(0, -52, C.green) + rect(-35, -56, 70, 5, C.woodD, 1);
    s += ln('M-30 -56 L-30 -78 M30 -56 L30 -78', C.woodD, 3) + cone(42, 36, -76, C.red);
    return s;
  }
  if (b === 'ballista') {
    s += cyl(31, 52, 0, C.stoneB) + bricks(31, 52, 0, C.stoneB) + crenels(31, -52, C.stoneB);
    s += p('M-10 -42 h20 v24 l-10 -6 l-10 6Z', C.red) + circ(0, -32, 4, C.gold);
    s += rect(-5, -76, 10, 22, gH(C.wood), 2) + ln('M-32 -74 Q0 -96 32 -74', C.woodD, 5) + ln('M-32 -74 L0 -66 L32 -74', '#eee', 1.4);
    s += ln('M0 -64 L0 -104', '#6b4423', 3) + p('M-5 -102 L0 -112 L5 -102Z', '#c9ced8');
    return s;
  }
  const ranger = b === 'ranger';
  const wall = ranger ? C.moss : C.stone, roof = ranger ? C.green : C.red;
  s += cyl(28, 54, 0, wall) + bricks(28, 54, 0, wall) + p('M-7 0 L-7 -12 A7 7 0 0 1 7 -12 L7 0Z', C.woodD) + win(0, -38);
  if (ranger) s += leaves(-20, -18) + leaves(18, -30, .9) + leaves(-14, -44, .8) + leaves(22, -8, .8);
  s += box(74, 8, -54, C.wood, 16) + fig(-13, -68, ranger ? D(C.green, .25) : C.green) + fig(13, -68, ranger ? D(C.green, .25) : C.green);
  s += rect(-37, -72, 74, 5, C.woodD, 1) + ln('M-32 -72 L-32 -96 M32 -72 L32 -96', C.woodD, 3);
  s += cone(46, 44, -94, roof) + flag(0, -136, 20, ranger ? L(C.green, .2) : C.gold);
  if (ranger) s += leaves(-26, -98, .9) + leaves(28, -100, .8);
  return s;
}

function mage(t = 1, b) {
  let s = shadow(34);
  if (t === 1) {
    s += box(36, 22, 0, C.stone, 11) + glow(0, -52, 30, C.purple);
    s += p('M0 -70 L11 -52 L0 -36 L-11 -52Z', gH(C.purple)) + ln('M0 -66 L5 -52', '#fff', 1.6);
    s += circ(-22, -60, 2, '#e6d4ff', '') + circ(20, -44, 1.6, '#e6d4ff', '');
    return s;
  }
  const wall = b === 'storm' ? '#cfd8e6' : b === 'sun' ? '#f3ead8' : '#ddd4ea';
  const roof = b === 'storm' ? C.blue : C.purple;
  if (t === 2) {
    s += cyl(22, 44, 0, wall) + bricks(22, 44, 0, wall) + win(0, -30, 9, 13, '#ffd76a');
    s += cone(30, 54, -44, roof) + glow(0, -104, 16, C.purple) + p('M0 -112 L5 -104 L0 -96 L-5 -104Z', '#e6d4ff');
    return s;
  }
  s += cyl(24, 62, 0, wall) + bricks(24, 62, 0, wall) + p('M-7 0 L-7 -12 A7 7 0 0 1 7 -12 L7 0Z', C.woodD);
  s += win(0, -46, 9, 13, b === 'sun' ? '#ffb84a' : '#ffd76a');
  if (b === 'sun') {
    s += ell(0, -62, 30, 9, gH(C.gold)) + dome(26, -64, C.gold) + rect(-3, -100, 6, 12, gH(C.gold), 2);
    s += glow(0, -118, 34, '#ffb020');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += ln(`M${Math.cos(a) * 15} ${-118 + Math.sin(a) * 15} L${Math.cos(a) * 22} ${-118 + Math.sin(a) * 22}`, '#ffcf4a', 2.5); }
    s += circ(0, -118, 12, gH('#ffd24a'));
    return s;
  }
  s += ell(0, -62, 32, 9, gH(D(wall, .1))) + cone(32, 58, -64, roof);
  s += p('M-25 -76 Q0 -66 25 -76 L22 -82 Q0 -72 -22 -82Z', C.gold);
  const orb = b === 'storm' ? '#9fd8ff' : '#c9a6ff';
  s += glow(0, -138, 30, b === 'storm' ? '#6cc8ff' : C.purple);
  s += `<ellipse cx="0" cy="-138" rx="24" ry="6" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="5 4"/>`;
  s += circ(0, -138, 9, gH(orb)) + circ(-3, -141, 2.5, '#fff', '');
  if (b === 'storm') s += ln('M-12 -150 L-18 -140 L-12 -138 L-20 -126', '#fff36b', 2.2) + ln('M13 -152 L19 -142 L13 -140 L21 -128', '#fff36b', 2.2);
  return s;
}

function soldier(x, y, dir = 1, col = C.blue) {
  return `<g transform="translate(${x},${y}) scale(${dir},1)">` + ell(0, 0, 8, 2.6, 'rgba(40,30,10,.25)', '') +
    ln('M-3 -1 L-3 -7 M3 -1 L3 -7', INK, 2.6) + ell(0, -12, 7, 7, col) + circ(0, -22, 6, C.skin) +
    p('M-6.5 -22 Q0 -32 6.5 -22 L6.5 -20 L-6.5 -20Z', '#b9c0cc') + ln('M7 -12 L15 -22', '#dfe4ec', 2.5) + ell(-7, -12, 4, 6, L(col, .2)) + '</g>';
}

function barracks(t = 1, b) {
  let s = shadow(40);
  if (t === 1) {
    s += p('M-32 0 L0 -46 L32 0 Z', gH('#efe2c4')) + p('M-16 0 L0 -46 L-4 0Z', C.red) + p('M8 0 L0 -46 L18 0Z', C.red);
    s += p('M-7 0 L0 -18 L7 0Z', '#5a4030') + flag(0, -46, 16, C.red) + box(14, 10, 4, C.wood, 5);
    return s;
  }
  if (t === 2) {
    s += box(64, 30, 0, C.wood, 18) + rect(-8, -20, 16, 20, '#5a4030', 2) + win(-21, -24, 8, 11) + win(21, -24, 8, 11);
    s += pyr(80, 30, -38, C.red) + flag(0, -68, 16, C.red);
    return s;
  }
  if (b === 'druid') {
    s += p('M-26 0 Q-20 -10 -18 -50 L18 -50 Q20 -10 26 0 Q12 -4 0 2 Q-12 -4 -26 0Z', gH('#8a5a33'));
    s += p('M-8 0 L-8 -16 A8 8 0 0 1 8 -16 L8 0Z', '#4f7a2c') + circ(5, -9, 1.5, C.gold, '') + win(12, -34, 8, 10, '#ffd76a');
    s += circ(-26, -66, 22, gH(C.green)) + circ(24, -68, 22, gH(C.green)) + circ(0, -86, 26, gH(L(C.green, .1))) + circ(-8, -60, 18, gH(D(C.green, .08)));
    s += circ(-14, -80, 3, '#ff8fb1', '') + circ(16, -74, 3, '#fff27a', '') + circ(4, -96, 3, '#ff8fb1', '');
    return s;
  }
  const knights = b === 'knights';
  s += box(74, 38, 0, C.stone, 20) + bricks(37, 30, -2, C.stone);
  s += p('M-9 0 L-9 -16 A9 9 0 0 1 9 -16 L9 0Z', C.woodD) + win(-24, -28) + win(24, -28);
  s += pyr(86, 34, -50, knights ? C.blue : C.blue) + flag(0, -84, 18, knights ? C.gold : C.blue);
  if (knights) {
    s += p('M-38 -46 h12 v26 l-6 -5 l-6 5Z', C.blue) + p('M26 -46 h12 v26 l-6 -5 l-6 5Z', C.blue);
    s += p('M-6 -38 h12 v6 q0 7 -6 10 q-6 -3 -6 -10Z', C.gold);
  }
  return s;
}

function cannon(col, sc = 1, ang = -38, y = -30) {
  return `<g transform="translate(0,${y}) rotate(${ang}) scale(${sc})">` + rect(-8, -28, 16, 30, gH(col), 4) + ell(0, -28, 8, 3.2, '#222') +
    rect(-9.5, -16, 19, 4, D(col, .2), 2) + '</g>';
}
function artillery(t = 1, b) {
  let s = shadow(38);
  if (t === 1) {
    s += box(56, 14, 0, C.wood, 18) + circ(0, -30, 10, gH('#55556a')) + cannon('#5d5d72', .9, -38, -32);
    s += circ(20, -18, 4, '#3b3b48') + circ(26, -18, 4, '#3b3b48') + circ(23, -23, 4, '#3b3b48');
    return s;
  }
  if (t === 2) {
    s += cyl(32, 20, 0, C.stoneB) + bricks(32, 20, 0, C.stoneB) + circ(0, -30, 13, gH('#55556a')) + cannon('#5d5d72', 1.2, -40, -34);
    return s;
  }
  if (b === 'dragon') {
    s += cyl(33, 22, 0, '#c9a594') + crenels(33, -22, '#c9a594') + glow(30, -78, 22, '#ff7a2a');
    s += `<g transform="translate(0,-34) rotate(-38)">` + rect(-10, -30, 20, 34, gH('#c84a3a'), 6) + p('M-12 -28 L-6 -48 L10 -48 L14 -30Z', gH('#d9574a')) +
      p('M-6 -48 L-12 -58 L-2 -50Z', '#f4c542') + p('M8 -48 L12 -60 L4 -50Z', '#f4c542') + circ(4, -38, 2.5, '#fff27a') + '</g>';
    s += p('M24 -70 Q34 -84 30 -96 Q40 -84 36 -72 Q34 -66 24 -70Z', '#ffb02a');
    return s;
  }
  if (b === 'rune') {
    s += cyl(34, 26, 0, '#7d8a9a') + crenels(34, -26, '#7d8a9a');
    s += ln('M-20 -12 l4 -8 l4 8 M-2 -14 l0 -8 l6 4 M14 -10 l6 -8', '#5ff2ff', 2.2) + glow(0, -16, 30, '#5ff2ff');
    s += circ(0, -38, 16, gH('#3f4a5e')) + cannon('#46526a', 1.6, -30, -40);
    s += `<g transform="translate(0,-40) rotate(-30)">` + rect(-13, -30, 26, 3, '#5ff2ff', 1, '') + rect(-13, -18, 26, 3, '#5ff2ff', 1, '') + '</g>';
    return s;
  }
  s += cyl(34, 24, 0, C.stoneB) + bricks(34, 24, 0, C.stoneB) + crenels(34, -24, C.stoneB);
  s += circ(0, -36, 15, gH('#6a5040')) + cannon('#c98a3a', 1.5, -36, -38);
  return s;
}

const TOWERS = { archer, mage, barracks, artillery };
function tower(kind, t, b) { return TOWERS[kind](t, b); }

function hp(w, y, f, col = '#e9473f') {
  return rect(-w / 2, y, w, 4, '#3a2a1d', 2, '') + rect(-w / 2 + 1, y + 1, (w - 2) * f, 2, col, 1, '');
}
function eyes(x1, x2, y, r = 2.6) {
  return circ(x1, y, r, '#fff', '') + circ(x2, y, r, '#fff', '') + circ(x1 + .8, y + .3, r * .48, '#222', '') + circ(x2 + .8, y + .3, r * .48, '#222', '');
}
const G = '#86c84e';
const ENEMIES = {
  goblin: () => ell(0, 0, 10, 3, 'rgba(40,30,10,.25)', '') + ln('M-4 -1 L-4 -8 M4 -1 L4 -8', INK, 3) + ell(0, -13, 9, 8, '#8b5a2b') +
    p('M-8 -28 L-19 -33 L-8 -22Z', G) + p('M8 -28 L19 -33 L8 -22Z', G) + circ(0, -26, 9, gH(G)) + eyes(-3, 3.5, -27) +
    ln('M-3 -21 Q0 -19 3 -21', INK, 1.2) + ln('M9 -13 L18 -20', '#cdd3dd', 2.5),
  wolf: () => ell(0, 0, 16, 3.5, 'rgba(40,30,10,.25)', '') + ln('M-10 -1 L-10 -9 M-4 -1 L-4 -9 M6 -1 L6 -9 M11 -1 L11 -9', INK, 2.8) +
    p('M-15 -14 Q-26 -22 -24 -8 Q-20 -12 -15 -11Z', gH(C.grey)) + ell(0, -13, 15, 7.5, gH(C.grey)) +
    p('M10 -22 L12 -32 L16 -23Z', D(C.grey, .1)) + p('M16 -22 L20 -31 L21 -21Z', D(C.grey, .1)) + circ(15, -18, 7, gH(C.grey)) +
    ell(22, -15, 5, 3.4, L(C.grey, .2)) + circ(26, -15.5, 1.6, '#222', '') + circ(16, -20, 1.8, '#ffe24a', ''),
  orc: () => ell(0, 0, 14, 4, 'rgba(40,30,10,.25)', '') + ln('M-6 -1 L-6 -11 M6 -1 L6 -11', INK, 4) + ell(0, -19, 13, 12, gH('#9aa0aa')) +
    circ(0, -38, 11, gH('#6fa64a')) + p('M-11 -40 A11 11 0 0 1 11 -40 L11 -37 L-11 -37Z', gH('#8a8f99')) + eyes(-4, 4, -35, 2.2) +
    p('M-5 -30 L-4 -26 L-3 -30Z', '#fff') + p('M3 -30 L4 -26 L5 -30Z', '#fff') + circ(-13, -18, 9, gH(C.wood)) + circ(-13, -18, 2.5, C.gold, '') +
    ln('M12 -12 L20 -34', '#6b4423', 3) + p('M17 -38 Q27 -36 24 -26 L19 -31Z', '#cdd3dd'),
  slime: () => ell(0, 0, 14, 3.5, 'rgba(40,30,10,.25)', '') + p('M-15 0 Q-17 -18 0 -23 Q17 -18 15 0 Q0 3 -15 0Z', gH('#59d6c2')) +
    ell(-6, -15, 4, 2.5, 'rgba(255,255,255,.7)', '') + eyes(-4, 4, -10, 2.8) + ln('M-2 -4 Q0 -2 2 -4', INK, 1.2),
  bat: () => ell(0, 0, 8, 2.4, 'rgba(40,30,10,.18)', '') + p('M0 -36 Q-12 -48 -27 -40 Q-21 -36 -23 -29 Q-15 -33 -11 -29 Q-7 -33 0 -31 Q7 -33 11 -29 Q15 -33 23 -29 Q21 -36 27 -40 Q12 -48 0 -36Z', gH('#7a52b8')) +
    ell(0, -34, 6, 7, gH('#6a45a0')) + p('M-4 -40 L-5 -46 L-1 -41Z', '#6a45a0') + p('M4 -40 L5 -46 L1 -41Z', '#6a45a0') +
    circ(-2.2, -35, 1.6, '#ffe24a', '') + circ(2.2, -35, 1.6, '#ffe24a', ''),
  shaman: () => ell(0, 0, 10, 3, 'rgba(40,30,10,.25)', '') + ln('M-4 -1 L-4 -8 M4 -1 L4 -8', INK, 3) + p('M-10 -4 Q-9 -20 0 -21 Q9 -20 10 -4Z', gH('#7b4fb0')) +
    p('M-8 -28 L-18 -32 L-8 -22Z', G) + p('M8 -28 L18 -32 L8 -22Z', G) + circ(0, -26, 9, gH(G)) + ell(0, -26, 7, 8, '#f2ead8') +
    circ(-2.8, -27, 1.8, '#222', '') + circ(2.8, -27, 1.8, '#222', '') + ln('M12 0 L14 -36', '#6b4423', 2.4) + glow(14, -39, 12, '#6dff8a') + circ(14, -39, 3.5, '#b8ffb0'),
  troll: () => ell(0, 0, 18, 5, 'rgba(40,30,10,.25)', '') + ln('M-8 -1 L-8 -14 M8 -1 L8 -14', INK, 5) + ell(0, -26, 18, 16, gH('#7a9db0')) +
    rect(-14, -18, 28, 8, '#8b5a2b', 3) + circ(0, -48, 12, gH('#86a9bc')) + eyes(-4, 4, -49, 2.3) + p('M-3 -44 Q0 -40 3 -44Z', '#5e7d8e') +
    ln('M16 -24 L28 -50', '#7a4e2a', 5) + ell(29, -53, 7, 9, gH('#8a5a33')),
  ogre: () => ell(0, 0, 26, 7, 'rgba(40,30,10,.28)', '') + ln('M-10 -1 L-10 -18 M10 -1 L10 -18', INK, 7) + ell(0, -34, 24, 22, gH('#e0a070')) +
    ell(0, -28, 15, 13, L('#e0a070', .18), '') + rect(-20, -20, 40, 10, '#7a3f2a', 4) + circ(0, -64, 15, gH('#e8ac7c')) + eyes(-5, 5, -66, 2.6) +
    p('M-6 -56 L-5 -51 L-3 -56Z', '#fff') + p('M3 -56 L5 -51 L6 -56Z', '#fff') +
    p('M-12 -76 L-12 -88 L-6 -81 L0 -91 L6 -81 L12 -88 L12 -76Z', gH(C.gold)) + circ(0, -84, 2, '#e9473f', '') +
    ln('M22 -30 L38 -70', '#7a4e2a', 6) + ell(40, -74, 9, 12, gH('#8a5a33')) + circ(37, -80, 2, '#ddd', '') + circ(43, -70, 2, '#ddd', '')
};
function enemy(kind, x, y, dir = 1, s = 1, hpf = null) {
  const top = { goblin: -40, wolf: -36, orc: -52, slime: -30, bat: -52, shaman: -44, troll: -66, ogre: -98 }[kind];
  return `<g transform="translate(${x},${y})"><g transform="scale(${dir * s},${s})">${ENEMIES[kind]()}</g>${hpf === null ? '' : `<g transform="scale(${s})">${hp(kind === 'ogre' ? 44 : 24, top, hpf, kind === 'ogre' ? '#b04ae0' : '#e9473f')}</g>`}</g>`;
}

function tree(x, y, s = 1, tone = 0) {
  const g = [C.green, '#4f9e45', '#6dbb52'][tone % 3];
  return `<g transform="translate(${x},${y}) scale(${s})">` + shadow(22, 2) + rect(-4, -18, 8, 20, gH('#8a5a33'), 2) +
    circ(-10, -26, 13, gH(D(g, .06))) + circ(11, -27, 13, gH(D(g, .1))) + circ(0, -40, 16, gH(g)) + ell(-5, -46, 5, 3, 'rgba(255,255,255,.25)', '') + '</g>';
}
function pine(x, y, s = 1, snow = false) {
  const g = '#3f8a56';
  return `<g transform="translate(${x},${y}) scale(${s})">` + shadow(16, 2) + rect(-3, -8, 6, 10, '#7a4e2a', 1) +
    p('M-18 -6 L0 -34 L18 -6Z', gH(g)) + p('M-14 -24 L0 -50 L14 -24Z', gH(L(g, .06))) +
    (snow ? p('M-6 -40 L0 -50 L6 -40 L3 -42 L0 -38 L-3 -42Z', '#fff', '') : '') + '</g>';
}
function bush(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">` + ell(0, 1, 16, 4, 'rgba(40,30,10,.2)', '') + circ(-7, -5, 8, gH('#5aa848')) + circ(7, -5, 8, gH('#4f9e45')) + circ(0, -10, 9, gH('#6dbb52')) + '</g>';
}
function rock(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">` + ell(0, 1, 14, 4, 'rgba(40,30,10,.2)', '') + p('M-13 0 L-9 -11 L1 -15 L11 -9 L13 0Z', gH('#b5b0a6')) + ln('M-2 -13 L1 -6', '#8f8a80', 1.2) + '</g>';
}
function cottage(x, y, s = 1, roof = C.red) {
  return `<g transform="translate(${x},${y}) scale(${s})">` + shadow(34) + box(52, 26, 0, '#f2e2c0', 14) + rect(-6, -16, 12, 16, C.woodD, 2) + win(-16, -20, 8, 9, '#ffd76a') + win(16, -20, 8, 9, '#ffd76a') + pyr(64, 26, -34, roof) + rect(12, -64, 7, 14, '#9a8f80', 1) + '</g>';
}

const ICON = {
  heart: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + p('M0 8 C-14 -2 -12 -14 -4 -12 C-1 -11 0 -8 0 -7 C0 -8 1 -11 4 -12 C12 -14 14 -2 0 8Z', gH('#f0574f')) + ell(-5, -7, 2.5, 1.8, 'rgba(255,255,255,.7)', '') + '</g>',
  coin: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + circ(0, 0, 10, gH(C.gold)) + circ(0, 0, 6.5, 'none') + ln('M-2 -3 L2 -3 M0 -4 L0 4', '#b8871c', 1.6) + '</g>',
  gem: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + p('M-10 -3 L-5 -9 L5 -9 L10 -3 L0 10Z', gH('#4fd1e8')) + ln('M-10 -3 L10 -3 M-5 -9 L-2 -3 L0 10 M5 -9 L2 -3', '#2b9db4', 1) + '</g>',
  star: (x, y, s = 1, on = true) => `<g transform="translate(${x},${y}) scale(${s})">` + p('M0 -11 L3.2 -3.5 L11 -3.4 L5 1.8 L7 10 L0 5.4 L-7 10 L-5 1.8 L-11 -3.4 L-3.2 -3.5Z', on ? gH(C.gold) : '#cbbfa6') + '</g>',
  flag: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + ln('M-6 10 L-6 -11', '#5a3a22', 2.5) + p('M-6 -11 L10 -6 L-6 0Z', gH(C.red)) + '</g>',
  swords: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + ln('M-10 10 L10 -10 M10 10 L-10 -10', '#e9eef5', 3.4) + ln('M-12 4 L-4 12 M12 4 L4 12', '#c98a3a', 3) + '</g>',
  meteor: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + p('M-2 -4 L-20 -22 L-8 -2 L-24 -10 L-4 6Z', '#ffb02a', '') + p('M-6 -2 L-16 -16 L-6 -4 L-18 -8 L-4 4Z', '#fff07a', '') + circ(4, 4, 10, gH('#8a5a3a')) + circ(1, 1, 2.5, '#6b4423', '') + circ(7, 7, 2, '#6b4423', '') + '</g>',
  frost: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + [0, 60, 120].map(a => `<g transform="rotate(${a})">` + ln('M0 -14 L0 14', '#eaf8ff', 3.2) + ln('M-4 -10 L0 -6 L4 -10 M-4 10 L0 6 L4 10', '#eaf8ff', 2.4) + '</g>').join('') + circ(0, 0, 3.5, '#9fe0ff') + '</g>',
  rush: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + ell(0, 8, 13, 4.5, gH('#d9a72a')) + ell(0, 3, 13, 4.5, gH('#e8b833')) + ell(0, -2, 13, 4.5, gH(C.gold)) + circ(4, -9, 8, gH(C.gold)) + ln('M-14 -14 L-10 -10 M-16 -4 L-11 -4', '#fff7c0', 2) + '</g>',
  pause: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + rect(-7, -9, 5, 18, '#fff', 1.5, '') + rect(2, -9, 5, 18, '#fff', 1.5, '') + '</g>',
  gear: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + [0, 45, 90, 135].map(a => `<rect x="-2.6" y="-11" width="5.2" height="22" rx="1.5" fill="#fff" transform="rotate(${a})"/>`).join('') + circ(0, 0, 7.5, '#fff', '') + circ(0, 0, 3, '#7a4e2d', '') + '</g>',
  lock: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + ln('M-5 -2 L-5 -7 A5 5 0 0 1 5 -7 L5 -2', '#6f675c', 2.6) + rect(-8, -3, 16, 12, '#8d857a', 2) + '</g>',
  trophy: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + p('M-9 -10 L9 -10 L8 0 Q0 8 -8 0Z', gH(C.gold)) + ln('M-9 -7 Q-15 -7 -12 0 L-7 2 M9 -7 Q15 -7 12 0 L7 2', '#d9a72a', 2) + rect(-2, 4, 4, 5, '#d9a72a', 0, '') + rect(-7, 9, 14, 4, '#b8871c', 1) + '</g>',
  tv: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">` + rect(-12, -8, 24, 17, '#5a4a6a', 3) + rect(-9, -5, 18, 11, '#9fe0ff', 2, '') + p('M-3 -3 L4 0.5 L-3 4Z', '#fff', '') + '</g>'
};
