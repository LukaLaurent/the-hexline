const NS = 'http://www.w3.org/2000/svg';
const W = 1280, H = 720;
const meas = document.createElementNS(NS, 'svg');
meas.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
document.body.appendChild(meas);

function smooth(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function track(d) {
  const el = document.createElementNS(NS, 'path');
  el.setAttribute('d', d);
  meas.appendChild(el);
  const len = el.getTotalLength();
  const at = f => { const q = el.getPointAtLength(f * len); return [q.x, q.y]; };
  const tan = f => { const a = at(Math.max(0, f - .002)), b = at(Math.min(1, f + .002)); const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; };
  const samples = [];
  for (let i = 0; i <= 400; i++) samples.push(at(i / 400));
  return { d, len, at, tan, samples };
}
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function near(samples, x, y) { let m = 1e9; for (const s of samples) m = Math.min(m, Math.hypot(s[0] - x, s[1] - y)); return m; }

const PATH = track(smooth([[-40, 182], [150, 178], [280, 200], [340, 280], [362, 380], [420, 470], [540, 512], [680, 492], [760, 412], [792, 300], [862, 222], [990, 206], [1080, 252], [1110, 350], [1122, 452], [1172, 524], [1330, 540]]));
const RIVER = track(smooth([[650, -40], [612, 120], [562, 280], [524, 420], [500, 560], [470, 770]]));
const SLOTS = [[.075, 1], [.15, -1], [.24, 1], [.30, -1], [.37, 1], [.455, -1], [.54, 1], [.60, -1], [.70, -1], [.74, 1], [.84, 1], [.905, -1]].map(([f, side]) => {
  const q = PATH.at(f), t = PATH.tan(f);
  return [q[0] - t[1] * side * 86, q[1] + t[0] * side * 86];
});

function textS(x, y, str, size = 22, fill = '#fff', anchor = 'start', font = 'Lilita One', stroke = '#3a2a1d') {
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" stroke="${stroke}" stroke-width="${size / 5}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
}
function textP(x, y, str, size = 16, fill = '#3a2a1d', anchor = 'start', weight = 500) {
  return `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${str}</text>`;
}
function plank(x, y, w, h, r = 14) {
  return rect(x, y + 4, w, h, 'rgba(40,25,10,.35)', r, '') + rect(x, y, w, h, gV('#8a5a33'), r) + rect(x + 4, y + 4, w - 8, h - 8, 'none', r - 4, '') +
    `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="${r - 4}" fill="none" stroke="#b07a48" stroke-width="2" opacity=".7"/>`;
}
function parch(x, y, w, h, r = 18) {
  return rect(x, y + 6, w, h, 'rgba(40,25,10,.3)', r, '') + rect(x, y, w, h, gV('#f7ecd2'), r) +
    `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="${r - 6}" fill="none" stroke="#d9c39a" stroke-width="2"/>`;
}
function btn(x, y, w, h, label, col = '#5fbf4a', size = 24) {
  return rect(x, y + 5, w, h, D(col, .35), h / 2, '') + rect(x, y, w, h, gV(col), h / 2) + rect(x + 10, y + 5, w - 20, h * .32, 'rgba(255,255,255,.25)', h * .16, '') +
    textS(x + w / 2, y + h / 2 + size * .36, label, size, '#fff', 'middle');
}
function roundBtn(x, y, r, col, inner) {
  return circ(x, y + 4, r, D(col, .4), '') + circ(x, y, r, gV(col)) + ell(x, y - r * .45, r * .6, r * .25, 'rgba(255,255,255,.25)', '') + inner;
}

function scenery(seed, avoid = []) {
  const R = rng(seed), items = [];
  const ok = (x, y, m) => near(PATH.samples, x, y) > m && near(RIVER.samples, x, y) > m - 14 && SLOTS.every(s => Math.hypot(s[0] - x, s[1] - y) > 54) && avoid.every(a => x < a[0] || x > a[2] || y < a[1] || y > a[3]);
  for (let i = 0; i < 420 && items.length < 50; i++) {
    const x = R() * 1320 - 20, y = R() * 760 - 10;
    const k = R();
    if (k < .5 && ok(x, y, 70)) items.push({ y, s: tree(x, y, .9 + R() * .35, i) });
    else if (k < .75 && ok(x, y, 52)) items.push({ y, s: bush(x, y, .7 + R() * .4) });
    else if (k < .86 && ok(x, y, 50)) items.push({ y, s: rock(x, y, .6 + R() * .5) });
  }
  return items;
}
function ground(seed) {
  const R = rng(seed);
  let s = rect(0, 0, W, H, '#8fd05c', 0, '');
  for (let i = 0; i < 46; i++) s += ell(R() * W, R() * H, 40 + R() * 90, 20 + R() * 40, R() < .5 ? '#84c552' : '#9bd968', '');
  for (let i = 0; i < 160; i++) s += circ(R() * W, R() * H, 2 + R() * 1.5, ['#fff', '#ffe066', '#ff9ec4', '#fff'][i % 4], '');
  s += `<path d="${RIVER.d}" fill="none" stroke="#4aa3cc" stroke-width="86" stroke-linecap="round"/>`;
  s += `<path d="${RIVER.d}" fill="none" stroke="#72c8ea" stroke-width="72" stroke-linecap="round"/>`;
  s += `<path d="${RIVER.d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="16 46" opacity=".5"/>`;
  s += `<path d="${RIVER.d}" fill="none" stroke="#bfe9fb" stroke-width="2" stroke-dasharray="8 70" stroke-dashoffset="30" opacity=".8" transform="translate(18,4)"/>`;
  s += `<path d="${PATH.d}" fill="none" stroke="#b98d55" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="${PATH.d}" fill="none" stroke="#e6cb8e" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="${PATH.d}" fill="none" stroke="#f1dcaa" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`;
  for (let i = 0; i < 60; i++) { const q = PATH.at(R()), t = PATH.tan(.5); s += ell(q[0] + (R() - .5) * 46, q[1] + (R() - .5) * 46, 4 + R() * 3, 2.5 + R() * 1.5, '#d1b277', ''); }
  let best = 1e9, bf = 0;
  PATH.samples.forEach((q, i) => { const d = near(RIVER.samples, q[0], q[1]); if (d < best) { best = d; bf = i / 400; } });
  const b = PATH.at(bf), bt = PATH.tan(bf), ang = Math.atan2(bt[1], bt[0]) * 180 / Math.PI;
  s += `<g transform="translate(${b[0]},${b[1]}) rotate(${ang})">` + rect(-62, -40, 124, 80, 'rgba(40,25,10,.25)', 6, '');
  for (let i = -6; i <= 5; i++) s += rect(i * 10.4, -36, 9.4, 72, gV(i % 2 ? '#b98552' : '#c69060'), 2);
  s += rect(-64, -42, 128, 8, gH('#8a5a33'), 3) + rect(-64, 34, 128, 8, gH('#8a5a33'), 3) + '</g>';
  for (const sl of SLOTS) s += slot(sl[0], sl[1]);
  return s;
}
function slot(x, y) {
  return `<g transform="translate(${x},${y})">` + ell(0, 4, 36, 13, 'rgba(40,30,10,.25)', '') + ell(0, 0, 34, 12, gH('#c3b9a6')) + ell(0, -3, 28, 9, '#d8cfbd', '') +
    ln('M-12 -3 L-12 -18', '#6b4423', 2) + p('M-12 -18 L-2 -15 L-12 -12Z', '#f4c542') + '</g>';
}
function spawnGate() {
  return `<g transform="translate(28,180)">` + p('M-60 40 L-60 -40 Q-60 -90 0 -92 Q60 -90 60 -40 L60 40 L36 40 L36 -36 Q36 -62 0 -64 Q-36 -62 -36 -36 L-36 40Z', gH('#8f877a')) +
    p('M-36 40 L-36 -36 Q-36 -62 0 -64 Q36 -62 36 -36 L36 40Z', '#2f2638', '') + circ(-10, -20, 3, '#ff5a4a', '') + circ(6, -22, 3, '#ff5a4a', '') +
    ln('M-56 -40 Q0 -100 56 -40', '#6f675c', 2) + leaves(-50, -66, 1.2) + leaves(48, -58) + '</g>';
}
function castle() {
  return `<g transform="translate(1238,548)">` + shadow(80, 6) + box(110, 52, 0, C.stone, 20) + p('M-18 0 L-18 -28 A18 18 0 0 1 18 -28 L18 0Z', '#5a4030') +
    `<g transform="translate(-58,6)">` + cyl(24, 80, 0, C.stone) + bricks(24, 80, 0, C.stone) + cone(30, 40, -80, C.blue) + flag(0, -120, 18, C.gold) + '</g>' +
    `<g transform="translate(58,6)">` + cyl(24, 80, 0, C.stone) + bricks(24, 80, 0, C.stone) + cone(30, 40, -80, C.blue) + flag(0, -120, 18, C.gold) + '</g>' + '</g>';
}

function battleScene(mode) {
  const objs = scenery(7, [[0, 0, 360, 90], [0, 590, 320, 720], [1010, 0, 1280, 80], [0, 90, 290, 370]]);
  objs.push({ y: 106, s: cottage(1000, 106, .9) }, { y: 132, s: cottage(1170, 132, .8, C.blue) });
  const T = mode === 1
    ? [[0, 'archer', 2], [2, 'mage', 3], [3, 'barracks', 2], [5, 'artillery', 3], [6, 'archer', 3, 'ranger'], [8, 'mage', 3, 'storm'], [10, 'artillery', 2]]
    : [[0, 'archer', 2], [2, 'mage', 3], [3, 'barracks', 3, 'knights'], [5, 'artillery', 3, 'dragon'], [6, 'archer', 3, 'ranger'], [8, 'mage', 3, 'storm'], [10, 'artillery', 2], [4, 'archer', 2]];
  for (const [i, k, t, b] of T) objs.push({ y: SLOTS[i][1], s: `<g transform="translate(${SLOTS[i][0]},${SLOTS[i][1] - 4}) scale(.84)">${tower(k, t, b)}</g>` });
  const wave = mode === 1
    ? [[.27, 'goblin', .9], [.29, 'goblin', 1], [.315, 'wolf', .7], [.36, 'goblin', .6], [.385, 'slime', 1], [.42, 'orc', .8], [.46, 'goblin', .4], [.49, 'bat', 1], [.52, 'shaman', .7], [.55, 'goblin', .3], [.62, 'wolf', .5], [.66, 'troll', .9], [.71, 'goblin', .5]]
    : [[.29, 'goblin', 1], [.31, 'wolf', .8], [.345, 'goblin', .7], [.38, 'slime', .9], [.42, 'orc', .6], [.47, 'goblin', .5], [.505, 'bat', .8], [.53, 'shaman', .6], [.58, 'goblin', .5], [.61, 'wolf', .4], [.66, 'troll', .7], [.72, 'goblin', .4], [.77, 'orc', .3], [.21, 'ogre', 1]];
  for (const [f, k, h] of wave) {
    const q = PATH.at(f), t = PATH.tan(f), j = (Math.sin(f * 999) * 12);
    objs.push({ y: q[1] + j, s: enemy(k, q[0] - t[1] * j, q[1] + t[0] * j, t[0] >= 0 ? 1 : -1, k === 'ogre' ? 1 : .95, h) });
  }
  const bq = PATH.at(.285), bt = PATH.tan(.285);
  objs.push({ y: bq[1] - 10, s: soldier(bq[0] + 14 + bt[0] * 20, bq[1] - 10, -1) }, { y: bq[1] + 12, s: soldier(bq[0] - 12 + bt[0] * 22, bq[1] + 14, -1) });
  if (mode === 2) objs.push({ y: bq[1] + 2, s: soldier(bq[0] + 28 + bt[0] * 14, bq[1] + 2, -1, D(C.blue, .1)) });
  objs.sort((a, b) => a.y - b.y);
  let s = ground(3) + spawnGate() + objs.map(o => o.s).join('') + castle();
  s += ln(`M${SLOTS[0][0] + 6} ${SLOTS[0][1] - 66} Q${(SLOTS[0][0] + PATH.at(.30)[0]) / 2} ${SLOTS[0][1] - 90} ${PATH.at(.30)[0] - 10} ${PATH.at(.30)[1] - 26}`, 'rgba(255,255,255,.35)', 1.5);
  const a1 = PATH.at(.42);
  s += ln(`M${a1[0] - 40} ${a1[1] - 60} L${a1[0] - 8} ${a1[1] - 30}`, '#6b4423', 2) + p(`M${a1[0] - 8} ${a1[1] - 30} l-7 -2 l3 -5Z`, '#cdd3dd', '');
  const m = SLOTS[2], mt = PATH.at(.385);
  s += glow(m[0] + (mt[0] - m[0]) * .6, m[1] - 90 + (mt[1] - m[1] + 70) * .6, 18, C.purple) + circ(m[0] + (mt[0] - m[0]) * .6, m[1] - 90 + (mt[1] - m[1] + 70) * .6, 5, '#f0e2ff', '');
  const art = SLOTS[5], tg = PATH.at(.52);
  s += `<path d="M${art[0]} ${art[1] - 60} Q${(art[0] + tg[0]) / 2} ${Math.min(art[1], tg[1]) - 170} ${tg[0]} ${tg[1] - 20}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="4 7"/>`;
  s += circ(tg[0] - 26, tg[1] - 92, 6, '#2f2f3a');
  const ex = PATH.at(.465);
  s += glow(ex[0], ex[1] - 12, 40, '#ff9a2a') + circ(ex[0] - 8, ex[1] - 16, 12, 'rgba(255,240,200,.85)', '') + circ(ex[0] + 9, ex[1] - 8, 10, 'rgba(255,220,160,.8)', '');
  const st = SLOTS[8], sq = PATH.at(.66);
  s += ln(`M${st[0]} ${st[1] - 104} L${(st[0] + sq[0]) / 2 + 10} ${(st[1] - 104 + sq[1] - 40) / 2} L${(st[0] + sq[0]) / 2 - 6} ${(st[1] - 104 + sq[1] - 40) / 2 + 8} L${sq[0]} ${sq[1] - 40}`, '#fff36b', 3);
  if (mode === 2) s += frostZone(PATH.at(.43)) + meteorFall(PATH.at(.61)) + rangeRing(SLOTS[2], 170);
  s += hud(mode);
  if (mode === 1) s += radial(SLOTS[4]);
  if (mode === 2) s += infoPanel();
  return s;
}
function frostZone(q) {
  let s = `<g transform="translate(${q[0]},${q[1]})">` + ell(0, 0, 92, 54, 'rgba(170,230,255,.35)', '') + `<ellipse cx="0" cy="0" rx="92" ry="54" fill="none" stroke="#e6f8ff" stroke-width="3" stroke-dasharray="10 6"/>`;
  const R = rng(11);
  for (let i = 0; i < 9; i++) { const x = (R() - .5) * 130, y = (R() - .5) * 70; s += p(`M${x} ${y} l5 -14 l5 14Z`, 'rgba(220,245,255,.9)'); }
  for (let i = 0; i < 6; i++) s += ICON.frost((R() - .5) * 150, (R() - .5) * 80 - 30, .5);
  return s + '</g>';
}
function meteorFall(q) {
  return `<g transform="translate(${q[0]},${q[1]})">` + ell(0, 0, 50, 22, 'rgba(255,120,40,.25)', '') + `<ellipse cx="0" cy="0" rx="50" ry="22" fill="none" stroke="#ffb02a" stroke-width="3" stroke-dasharray="8 6"/>` +
    `<g transform="translate(46,-170) scale(2.6)">${ICON.meteor(0, 0)}</g>` + '</g>';
}
function rangeRing(sl, r) {
  return ell(sl[0], sl[1], r, r * .72, 'rgba(255,255,255,.14)', '') + `<ellipse cx="${sl[0]}" cy="${sl[1]}" rx="${r}" ry="${r * .72}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="12 8"/>` +
    ell(sl[0], sl[1], 40, 14, 'none', '') + `<ellipse cx="${sl[0]}" cy="${sl[1]}" rx="42" ry="15" fill="none" stroke="#f4c542" stroke-width="4"/>`;
}
function hud(mode) {
  let s = plank(14, 12, 470, 58);
  s += ICON.heart(46, 42, 1.3) + textS(68, 51, '18', 26) + ICON.coin(132, 41, 1.3) + textS(154, 51, mode === 2 ? '1 240' : '340', 26) + ICON.flag(262, 41, 1.2) + textS(282, 51, 'Wave 4 / 12', 24);
  if (mode === 2) s += rect(410, 24, 66, 34, gV('#f4c542'), 17) + textS(443, 49, 'x2 6s', 17, '#fff', 'middle');
  s += plank(1006, 12, 260, 58) + roundBtn(1042, 41, 21, '#e0574f', ICON.pause(1042, 41)) + roundBtn(1230, 41, 21, '#6b8fb3', ICON.gear(1230, 41, .9));
  ['x1', 'x2', 'x3'].forEach((t, i) => { const on = i === 1; s += rect(1076 + i * 40, 24, 36, 34, on ? gV('#f4c542') : 'rgba(255,255,255,.14)', 10, on ? 'o' : '') + textS(1094 + i * 40, 48, t, 18, '#fff', 'middle'); });
  s += `<g transform="translate(82,268)">` + circ(0, 0, 36, 'rgba(40,25,10,.35)', '') + `<circle cx="0" cy="0" r="36" fill="none" stroke="#f4c542" stroke-width="5" stroke-dasharray="${2 * Math.PI * 36 * .62} 999" transform="rotate(-90)"/>` +
    roundBtn(0, 0, 28, '#d9534f', ICON.swords(0, 0, 1.1)) + rect(16, -48, 58, 26, gV('#fff7e0'), 13) + ICON.coin(32, -35, .7) + textP(42, -29, '+24', 15, '#3a2a1d', 'start', 600) + '</g>';
  s += `<g transform="translate(130,322)">` + rect(0, 0, 150, 34, 'rgba(40,25,10,.55)', 17, '') + textP(12, 22, 'Next', 14, '#f7ecd2', 'start', 500) +
    `<g transform="translate(62,26) scale(.55)">${ENEMIES.goblin()}</g>` + textP(74, 22, '12', 14, '#fff', 'start', 600) + `<g transform="translate(104,26) scale(.5)">${ENEMIES.wolf()}</g>` + textP(122, 22, '4', 14, '#fff', 'start', 600) + '</g>';
  const spells = [['meteor', 'Meteor', mode === 2 ? .9 : 0, '#e8743a'], ['frost', 'Frost', mode === 2 ? .55 : .3, '#4aa8e0'], ['rush', 'Gold rush', mode === 2 ? .2 : 0, '#e0a72a']];
  spells.forEach(([k, name, cd, col], i) => {
    const x = 66 + i * 96, y = 642;
    s += roundBtn(x, y, 38, col, ICON[k](x, y, 1.3));
    if (cd > 0) {
      const a = cd * Math.PI * 2, ex = x + 38 * Math.sin(a), ey = y - 38 * Math.cos(a);
      s += `<path d="M${x} ${y} L${x} ${y - 38} A38 38 0 ${cd > .5 ? 1 : 0} 1 ${ex} ${ey} Z" fill="rgba(30,20,40,.55)"/>` + textS(x, y + 8, mode === 2 && k !== 'meteor' ? 'on' : (Math.round(cd * 30) + 's'), 22, '#fff', 'middle');
    } else s += `<circle cx="${x}" cy="${y}" r="42" fill="none" stroke="#fff6b0" stroke-width="3" opacity=".8"/>`;
    s += textS(x, y + 62, name, 15, '#fff', 'middle');
  });
  return s;
}
function radial(sl) {
  const [x, y] = sl;
  let s = ell(x, y, 150, 108, 'rgba(255,255,255,.12)', '') + `<ellipse cx="${x}" cy="${y}" rx="150" ry="108" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="10 8"/>`;
  s += circ(x, y - 10, 92, 'rgba(40,25,10,.35)', '') + `<circle cx="${x}" cy="${y - 10}" r="92" fill="none" stroke="#f7ecd2" stroke-width="4"/>`;
  const opts = [['archer', 70, -90], ['mage', 100, 0], ['artillery', 125, 90], ['barracks', 90, 180]];
  for (const [k, cost, ang] of opts) {
    const a = ang * Math.PI / 180, bx = x + Math.cos(a) * 92, by = y - 10 + Math.sin(a) * 92, on = k === 'archer';
    s += circ(bx, by + 4, 34, 'rgba(40,25,10,.4)', '') + circ(bx, by, 34, gV(on ? '#fff3c4' : '#f7ecd2')) + (on ? `<circle cx="${bx}" cy="${by}" r="38" fill="none" stroke="#f4c542" stroke-width="4"/>` : '');
    s += `<g transform="translate(${bx},${by + 20}) scale(.36)">${tower(k, 1)}</g>`;
    s += rect(bx - 30, by + 26, 60, 24, gV('#5a3a22'), 12) + ICON.coin(bx - 14, by + 38, .7) + textS(bx + 8, by + 44, cost, 16, '#fff', 'middle');
  }
  s += parch(x + 150, y - 150, 240, 92, 14) + textS(x + 166, y - 118, 'Archer Tower', 20, '#fff') + textP(x + 166, y - 92, 'Fast arrows, single target.', 14) + textP(x + 166, y - 72, 'Hits flying enemies.', 14);
  return s;
}
function infoPanel() {
  const x = 372, y = 548;
  let s = parch(x, y, 620, 158, 20);
  s += circ(x + 70, y + 72, 52, gV('#efe0bd')) + `<g transform="translate(${x + 70},${y + 118}) scale(.5)">${tower('mage', 3)}</g>`;
  s += textS(x + 140, y + 38, 'Arcane Tower', 24, '#fff') + [0, 1, 2].map(i => ICON.star(x + 322 + i * 22, y + 30, .8)).join('');
  const stats = [['Damage', '38 - 52'], ['Speed', '1.2 / s'], ['Range', '170']];
  stats.forEach(([k, v], i) => { s += textP(x + 140 + i * 110, y + 64, k, 13, '#8a6f4a') + textP(x + 140 + i * 110, y + 84, v, 18, '#3a2a1d', 'start', 600); });
  s += textP(x + 140, y + 112, 'Target', 13, '#8a6f4a');
  ['First', 'Last', 'Strong', 'Close'].forEach((t, i) => { const on = i === 2; s += rect(x + 140 + i * 68, y + 118, 64, 28, on ? gV('#9a63e0') : '#eadbb8', 14, on ? 'o' : '') + textP(x + 172 + i * 68, y + 137, t, 14, on ? '#fff' : '#6b5538', 'middle', 600); });
  s += textP(x + 438, y + 30, 'Specialise', 13, '#8a6f4a');
  s += rect(x + 436, y + 38, 82, 76, gV('#dfe9f7'), 12) + `<g transform="translate(${x + 477},${y + 104}) scale(.32)">${tower('mage', 3, 'storm')}</g>`;
  s += rect(x + 526, y + 38, 82, 76, gV('#fbefd2'), 12) + `<g transform="translate(${x + 567},${y + 104}) scale(.32)">${tower('mage', 3, 'sun')}</g>`;
  s += rect(x + 436, y + 118, 82, 26, gV('#5a3a22'), 13) + ICON.coin(x + 452, y + 131, .6) + textS(x + 484, y + 137, '300', 15, '#fff', 'middle');
  s += rect(x + 526, y + 118, 82, 26, gV('#5a3a22'), 13) + ICON.coin(x + 542, y + 131, .6) + textS(x + 574, y + 137, '300', 15, '#fff', 'middle');
  s += btn(x + 518, y - 44, 102, 36, 'Sell 160', '#d9534f', 17);
  return s;
}

const NODES = [[150, 560], [250, 470], [210, 350], [330, 280], [450, 340], [520, 450], [650, 480], [760, 400], [800, 280], [920, 230], [1040, 300], [1140, 200]];
function worldMap(modal) {
  const R = rng(5);
  let s = rect(0, 0, W, H, '#f1dfb4', 0, '');
  s += p('M0 0 L700 0 Q620 200 690 380 Q760 560 640 720 L0 720Z', '#b9dc8a', '');
  s += p('M700 0 Q620 200 690 380 Q760 560 640 720 L1280 720 L1280 0Z', '#dfe9f2', '');
  for (let i = 0; i < 30; i++) s += ell(R() * 640, R() * 720, 40 + R() * 60, 20 + R() * 30, '#a9d27a', '');
  s += `<path d="M560 -20 Q520 200 600 360 Q660 520 560 740" fill="none" stroke="#7fc6e6" stroke-width="26" stroke-linecap="round"/>`;
  const objs = [];
  for (let i = 0; i < 26; i++) { const x = 40 + R() * 600, y = 60 + R() * 640; if (NODES.every(n => Math.hypot(n[0] - x, n[1] - y) > 60) && y > 110) objs.push({ y, s: tree(x, y, .8, i) }); }
  for (let i = 0; i < 16; i++) { const x = 720 + R() * 540, y = 90 + R() * 600; if (NODES.every(n => Math.hypot(n[0] - x, n[1] - y) > 70)) objs.push({ y, s: mountain(x, y, .8 + R() * .7) }); }
  for (let i = 0; i < 14; i++) { const x = 700 + R() * 560, y = 120 + R() * 580; if (NODES.every(n => Math.hypot(n[0] - x, n[1] - y) > 50)) objs.push({ y, s: pine(x, y, .9, true) }); }
  objs.push({ y: 610, s: cottage(330, 610, .8) }, { y: 640, s: cottage(420, 650, .7, C.blue) });
  objs.sort((a, b) => a.y - b.y);
  s += objs.map(o => o.s).join('');
  s += `<path d="${smooth(NODES)}" fill="none" stroke="#8a5a33" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  const stars = [3, 3, 2, 3];
  NODES.forEach(([x, y], i) => {
    const done = i < 4, cur = i === 4, lock = i > 4;
    if (cur) s += glow(x, y, 56, '#ffd24a');
    s += `<g transform="translate(${x},${y})">` + ell(0, 22, 24, 7, 'rgba(40,30,10,.3)', '') +
      p('M-22 -24 L22 -24 L22 0 Q22 18 0 28 Q-22 18 -22 0Z', gV(lock ? '#b7ad9a' : i < 6 ? '#d9534f' : '#4f86d9')) +
      `<path d="M-22 -24 L22 -24 L22 0 Q22 18 0 28 Q-22 18 -22 0Z" fill="none" stroke="${done || cur ? '#f4c542' : '#8d857a'}" stroke-width="4"/>` +
      (lock ? ICON.lock(0, 2, 1.1) : textS(0, 9, i + 1, 24, '#fff', 'middle'));
    if (done) s += [0, 1, 2].map(k => ICON.star(-23 + k * 23, 46 - (k === 1 ? 5 : 0), 1, k < stars[i])).join('');
    s += '</g>';
  });
  s += ribbon(300, 120, 'Honeymeadow', '#d9534f') + ribbon(960, 120, 'Frostbell Peaks', '#4f86d9');
  s += plank(870, 12, 396, 58) + ICON.star(902, 41, 1.3) + textS(922, 51, '11 / 36', 24) + ICON.gem(1040, 42, 1.3) + textS(1060, 51, '240', 24) + roundBtn(1230, 41, 21, '#6b8fb3', ICON.gear(1230, 41, .9));
  s += plank(14, 12, 380, 58);
  [['Camp', '#5fbf4a'], ['Shop', '#e0a72a'], ['Quests', '#9a63e0']].forEach(([t, c], i) => { s += btn(26 + i * 122, 22, 112, 38, t, c, 18); });
  s += circ(384, 24, 9, '#e9473f') + textS(384, 30, '2', 13, '#fff', 'middle');
  s += mentorBubble(700, 556, 'Goblins are crossing the Old Mill Ford. Build archers near the bridge, they hate getting their feet wet!');
  if (modal) s += rect(0, 0, W, H, 'rgba(30,20,10,.5)', 0, '') + levelCard();
  return s;
}
function mountain(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})">` + p('M-50 0 L-8 -70 L10 -50 L22 -64 L54 0Z', gH('#a8b6c8')) + p('M-8 -70 L-20 -50 L-10 -54 L-2 -46 L6 -56 L10 -50Z', '#fff', '') + p('M22 -64 L14 -52 L22 -55 L30 -50Z', '#fff', '') + '</g>';
}
function ribbon(x, y, t, col) {
  const w = t.length * 15 + 60;
  return p(`M${x - w / 2 - 26} ${y - 14} L${x - w / 2} ${y - 14} L${x - w / 2} ${y + 22} L${x - w / 2 - 26} ${y + 22} L${x - w / 2 - 16} ${y + 4}Z`, D(col, .25)) +
    p(`M${x + w / 2 + 26} ${y - 14} L${x + w / 2} ${y - 14} L${x + w / 2} ${y + 22} L${x + w / 2 + 26} ${y + 22} L${x + w / 2 + 16} ${y + 4}Z`, D(col, .25)) +
    rect(x - w / 2, y - 22, w, 38, gV(col), 6) + textS(x, y + 6, t, 22, '#fff', 'middle');
}
function mentorBubble(x, y, text) {
  const words = text.split(' '), lines = [];
  let cur = '';
  for (const w of words) { if ((cur + ' ' + w).length > 46) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  lines.push(cur);
  let s = `<g transform="translate(${x},${y})">` + circ(70, 70, 62, gV('#f7ecd2')) + `<g transform="translate(70,74) scale(.9)">${MENTORS.owl()}</g>`;
  s += parch(142, 8, 420, 40 + lines.length * 24, 16) + p('M146 58 L128 74 L152 66Z', '#f5e8cc', '');
  s += textS(162, 36, 'Professor Pip', 18, '#fff');
  lines.forEach((l, i) => { s += textP(162, 62 + i * 22, l, 16); });
  return s + '</g>';
}
function levelCard() {
  const x = 320, y = 70, w = 640, h = 590;
  let s = parch(x, y, w, h, 24) + ribbon(x + w / 2, y + 8, 'Level 5: Old Mill Ford', '#d9534f');
  s += [0, 1, 2].map(i => ICON.star(x + w / 2 - 48 + i * 48, y + 74 - (i === 1 ? 8 : 0), 2, false)).join('');
  s += textP(x + 40, y + 124, 'Enemies', 14, '#8a6f4a', 'start', 600);
  ['goblin', 'wolf', 'slime', 'orc', 'bat', 'shaman', 'troll'].forEach((k, i) => { s += circ(x + 64 + i * 64, y + 160, 26, '#eadbb8', '') + enemy(k, x + 64 + i * 64, y + 178, 1, k === 'troll' ? .6 : .8); });
  s += textP(x + 40, y + 222, 'Challenges', 14, '#8a6f4a', 'start', 600) + textP(x + w - 40, y + 222, 'Tap to add, more danger, more gems', 13, '#8a6f4a', 'end');
  const ch = [['Swift foes', 'Enemies move 25% faster', '+20%', true], ['Thin purse', 'Start with half the gold', '+25%', false], ['Iron will', 'Only 1 life', '+60%', false], ['No magic', 'Spells are locked', '+30%', true]];
  ch.forEach(([n, d, r, on], i) => {
    const yy = y + 236 + i * 58;
    s += rect(x + 36, yy, w - 72, 50, on ? '#fbe7b0' : '#efe2c4', 14, '') + (on ? `<rect x="${x + 36}" y="${yy}" width="${w - 72}" height="50" rx="14" fill="none" stroke="#e0a72a" stroke-width="3"/>` : '');
    s += circ(x + 66, yy + 25, 15, on ? gV('#e0a72a') : '#d8c9a8') + (on ? ln(`M${x + 59} ${yy + 25} l5 5 l9 -10`, '#fff', 3) : '');
    s += textP(x + 94, yy + 22, n, 17, '#3a2a1d', 'start', 600) + textP(x + 94, yy + 41, d, 13, '#6b5538');
    s += ICON.gem(x + w - 104, yy + 25, .8) + textP(x + w - 90, yy + 31, r, 16, '#2b8da4', 'start', 600);
  });
  s += rect(x + 36, y + 474, w - 72, 34, '#e5d3ac', 17, '') + textP(x + 56, y + 497, 'Reward', 15, '#6b5538', 'start', 600) + ICON.gem(x + w - 140, y + 491, .8) + textP(x + w - 124, y + 497, 'x1.5 gems', 16, '#2b8da4', 'start', 600);
  s += btn(x + 36, y + 524, 230, 50, 'Endless', '#6b8fb3', 22) + ICON.trophy(x + 70, y + 549, 1) + rect(x + 186, y + 512, 72, 24, gV('#f4c542'), 12) + textP(x + 222, y + 529, 'best 37', 13, '#3a2a1d', 'middle', 600);
  s += btn(x + w - 336, y + 524, 300, 50, 'Play', '#5fbf4a', 26);
  return s;
}

function campScreen() {
  let s = rect(0, 0, W, H, gV('#e9d7ae'), 0, '');
  for (let i = 0; i < 9; i++) s += rect(0, 90 + i * 72, W, 2, 'rgba(140,100,60,.12)', 0, '');
  s += plank(14, 12, W - 28, 64);
  [['Upgrades', 1], ['Shop', 0], ['Quests', 0]].forEach(([t, on], i) => { s += rect(30 + i * 150, 22, 140, 44, on ? gV('#f4c542') : 'rgba(255,255,255,.14)', 22, on ? 'o' : '') + textS(100 + i * 150, 52, t, 20, '#fff', 'middle'); });
  s += ICON.star(1040, 44, 1.4) + textS(1062, 54, '11', 26) + ICON.gem(1130, 45, 1.3) + textS(1150, 54, '240', 26);
  const cols = [['Archers', 'archer', '#5fae4c'], ['Mages', 'mage', '#9a63e0'], ['Barracks', 'barracks', '#4f86d9'], ['Artillery', 'artillery', '#c98a3a'], ['Spells', null, '#e8743a']];
  const owned = [3, 2, 1, 2, 1];
  cols.forEach(([n, k, col], c) => {
    const x = 120 + c * 188;
    s += circ(x, 140, 42, gV('#f7ecd2')) + (k ? `<g transform="translate(${x},${172}) scale(.42)">${tower(k, 2)}</g>` : ICON.meteor(x, 140, 1.5));
    s += textS(x, 206, n, 20, '#fff', 'middle');
    for (let r = 0; r < 5; r++) {
      const y = 260 + r * 90, got = r < owned[c], next = r === owned[c];
      if (r < 4) s += rect(x - 4, y + 26, 8, 38, got && r + 1 < owned[c] ? col : '#cdb991', 4, '');
      s += circ(x, y, 30, got ? gV(col) : next ? gV('#fff7e0') : '#d8c6a0') + (next ? `<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#f4c542" stroke-width="4"/>` : '');
      s += got ? ln(`M${x - 10} ${y} l7 7 l13 -14`, '#fff', 4) : (next ? ICON.star(x - 9, y, .75) + textS(x + 9, y + 7, r + 1, 18, '#fff', 'middle') : ICON.lock(x, y, 1));
    }
  });
  const px = 950, py = 250;
  s += parch(px, py, 300, 300, 20) + circ(px + 150, py + 60, 36, gV('#fff7e0')) + `<g transform="translate(${px + 150},${py + 80}) scale(.36)">${tower('artillery', 2)}</g>`;
  s += textS(px + 150, py + 130, 'Heavy Powder', 22, '#fff', 'middle') + textP(px + 150, py + 160, 'Artillery blasts are 15% wider', 15, '#3a2a1d', 'middle') + textP(px + 150, py + 182, 'and deal 10% more damage.', 15, '#3a2a1d', 'middle');
  s += btn(px + 40, py + 206, 220, 46, 'Buy  3', '#5fbf4a', 22) + ICON.star(px + 192, py + 228, .9);
  s += textP(px + 150, py + 280, 'Reset all: free, stars refunded', 13, '#8a6f4a', 'middle');
  return s;
}
function shopScreen() {
  let s = rect(0, 0, W, H, gV('#e9d7ae'), 0, '');
  s += plank(14, 12, W - 28, 64);
  [['Upgrades', 0], ['Shop', 1], ['Quests', 0]].forEach(([t, on], i) => { s += rect(30 + i * 150, 22, 140, 44, on ? gV('#f4c542') : 'rgba(255,255,255,.14)', 22, on ? 'o' : '') + textS(100 + i * 150, 52, t, 20, '#fff', 'middle'); });
  s += ICON.star(1040, 44, 1.4) + textS(1062, 54, '11', 26) + ICON.gem(1130, 45, 1.3) + textS(1150, 54, '240', 26);
  const items = [
    ['Free gems', 'Watch a short video', 'tv', 'Free', '#5fbf4a'], ['War chest', '+80 starting gold, next 3 levels', 'coin', '60', '#e0a72a'],
    ['Extra meteor', '1 more meteor charge, next level', 'meteor', '40', '#e0a72a'], ['Bonus life', '+5 lives, next level', 'heart', '30', '#e0a72a'],
    ['Winter roofs', 'Snowy look for all towers', 'frost', '400', '#9a63e0'], ['Gold rush+', 'Gold rush lasts 3 s longer, forever', 'rush', '900', '#9a63e0']
  ];
  items.forEach(([n, d, ic, cost, col], i) => {
    const x = 30 + (i % 3) * 245, y = 100 + Math.floor(i / 3) * 290;
    s += parch(x, y, 230, 270, 18) + circ(x + 115, y + 80, 50, gV(i === 0 ? '#e3f5d8' : '#fff7e0')) + ICON[ic](x + 115, y + 80, 2.6);
    s += textS(x + 115, y + 160, n, 21, '#fff', 'middle') + textP(x + 115, y + 186, d.length > 28 ? d.slice(0, d.lastIndexOf(' ', 28)) : d, 13, '#6b5538', 'middle');
    if (d.length > 28) s += textP(x + 115, y + 203, d.slice(d.lastIndexOf(' ', 28) + 1), 13, '#6b5538', 'middle');
    s += btn(x + 30, y + 214, 170, 40, cost === 'Free' ? 'Free' : '', col, 20) + (cost === 'Free' ? '' : textS(x + 104, y + 241, cost, 20, '#fff', 'middle') + ICON.gem(x + 112 + cost.length * 6, y + 234, .8));
  });
  const qx = 780;
  s += parch(qx, 100, 470, 560, 20) + textS(qx + 30, 142, 'Daily quests', 24, '#fff') + textP(qx + 440, 140, 'New in 6 h 12 min', 13, '#8a6f4a', 'end');
  const qs = [['Defeat 300 goblins', 214, 300, 15], ['Win a level with 3 stars', 1, 1, 20], ['Cast 10 spells', 4, 10, 15]];
  qs.forEach(([n, a, b, g], i) => {
    const y = 166 + i * 86, done = a >= b;
    s += rect(qx + 24, y, 422, 74, done ? '#e3f5d8' : '#efe2c4', 14, '') + textP(qx + 44, y + 28, n, 17, '#3a2a1d', 'start', 600);
    s += rect(qx + 44, y + 42, 250, 14, '#d8c6a0', 7, '') + rect(qx + 44, y + 42, 250 * Math.min(1, a / b), 14, done ? '#5fbf4a' : '#e0a72a', 7, '') + textP(qx + 304, y + 54, `${a} / ${b}`, 13, '#6b5538');
    s += done ? btn(qx + 350, y + 18, 84, 38, `${g}`, '#5fbf4a', 18) + ICON.gem(qx + 408, y + 36, .7) : ICON.gem(qx + 386, y + 36, 1) + textP(qx + 402, y + 42, g, 17, '#2b8da4', 'start', 600);
  });
  s += textS(qx + 30, 460, 'Login streak', 22, '#fff') + textP(qx + 440, 458, 'Day 4', 14, '#8a6f4a', 'end');
  for (let d = 0; d < 7; d++) {
    const x = qx + 30 + d * 60, y = 480, got = d < 3, today = d === 3;
    s += rect(x, y, 52, 82, got ? '#e3f5d8' : today ? gV('#fff3c4') : '#efe2c4', 12, today ? 'o' : '') + textP(x + 26, y + 20, `D${d + 1}`, 13, '#6b5538', 'middle', 600);
    s += (d === 6 ? ICON.trophy(x + 26, y + 46, 1.2) : ICON.gem(x + 26, y + 46, .9)) + textP(x + 26, y + 74, d === 6 ? 'chest' : String(5 + d * 5), 12, '#2b8da4', 'middle', 600);
    if (got) s += ln(`M${x + 38} ${y + 30} l4 4 l8 -9`, '#5fbf4a', 3);
  }
  s += btn(qx + 140, 586, 190, 46, 'Claim day 4', '#5fbf4a', 19);
  return s;
}

const MENTORS = {
  owl: () => ell(0, 30, 34, 10, 'rgba(40,30,10,.2)', '') + ell(0, 0, 34, 36, gH('#a87a52')) + ell(0, 10, 22, 22, '#f0dcb8', '') +
    p('M-30 -20 L-36 -44 L-14 -30Z', '#8a5f3c') + p('M30 -20 L36 -44 L14 -30Z', '#8a5f3c') +
    circ(-13, -8, 12, '#fff') + circ(13, -8, 12, '#fff') + circ(-11, -7, 6, '#2a2030', '') + circ(15, -7, 6, '#2a2030', '') + circ(-9, -10, 2, '#fff', '') + circ(17, -10, 2, '#fff', '') +
    ln('M-28 -8 A12 12 0 0 1 -2 -8 M2 -8 A12 12 0 0 1 28 -8', '#c9a14a', 2.5) +
    p('M-4 4 L0 12 L4 4Z', '#f4a83a') + p('M-26 -32 L0 -78 L26 -32 Q0 -24 -26 -32Z', gH('#4f6fd0')) + circ(2, -56, 3, C.gold, '') + circ(-8, -42, 2, C.gold, ''),
  badger: () => ell(0, 30, 34, 10, 'rgba(40,30,10,.2)', '') + ell(0, 22, 30, 18, gH('#8d9aa8')) + ell(0, -6, 28, 30, gH('#6e6e78')) +
    p('M-10 -36 Q0 -40 10 -36 L6 18 Q0 22 -6 18Z', '#f4f1ea', '') + circ(-24, -28, 8, '#5a5a62') + circ(24, -28, 8, '#5a5a62') +
    circ(-12, -6, 4, '#222', '') + rect(5, -12, 15, 11, '#2a2a2a', 3) + ln('M-24 -14 L28 -18', '#2a2a2a', 2) + ell(0, 12, 7, 5, '#2a2a2a') +
    ln('M-6 22 Q0 26 6 22', '#2a2a2a', 2) + p('M-30 30 L30 30 L26 46 L-26 46Z', gH(C.blue)),
  witch: () => ell(0, 30, 34, 10, 'rgba(40,30,10,.2)', '') + p('M-30 46 Q-30 14 0 12 Q30 14 30 46Z', gH('#7b4fb0')) + circ(0, -6, 24, gH('#f2c9a0')) +
    p('M-26 4 Q-30 -22 -14 -26 L14 -26 Q30 -22 26 4 Q20 -12 0 -14 Q-20 -12 -26 4Z', '#e8e4ee') + circ(-9, -4, 7, 'none') + `<circle cx="-9" cy="-4" r="7" fill="rgba(255,255,255,.5)" stroke="#6b4423" stroke-width="2"/><circle cx="9" cy="-4" r="7" fill="rgba(255,255,255,.5)" stroke="#6b4423" stroke-width="2"/>` +
    circ(-9, -4, 2.4, '#2a2030', '') + circ(9, -4, 2.4, '#2a2030', '') + ln('M-6 10 Q0 14 6 10', '#a0523a', 2) + circ(0, 4, 3, '#e8a080', '') +
    p('M-44 -22 Q0 -36 44 -22 Q0 -14 -44 -22Z', gH('#6a3fa0')) + p('M-20 -28 Q-6 -60 18 -84 Q10 -56 20 -28Z', gH('#7b4fb0')) + rect(-18, -34, 38, 7, C.gold, 2)
};

function namesSection() {
  const names = [
    ['Bramblekeep', 'Hold the hedge, save the shire.', '#5fae4c', 'A cosy kingdom walled by brambles. Short, easy to say in French too.'],
    ['Thistlewatch', 'Guardians of the thistle lands.', '#9a63e0', 'Storybook and a bit whimsical, room for a thistle logo.'],
    ['Lanternfall', 'Keep the lanterns lit.', '#e0a72a', 'Each level defends a village lantern; warm glow as the visual identity.'],
    ['Hearth & Tower', 'Defend every hearth.', '#d9534f', 'Says exactly what the game is. Very clear on a store listing.'],
    ['Mossgate', 'No goblin passes the gate.', '#4f86d9', 'Short, memorable, the castle gate at the end of each map is the logo.']
  ];
  return names.map(([n, t, c, d], i) => `<div class="name"><svg viewBox="0 0 420 110"><g transform="translate(210,58) scale(${Math.min(1.45, 400 / (n.length * 15 + 112)).toFixed(2)}) translate(-210,-52)">${ribbon(210, 52, n, c)}</g></svg><div class="tag">${t}</div><div class="why">${d}</div><div class="num">${i + 1}</div></div>`).join('');
}

function sheet(kind, label) {
  const br = { archer: [['ranger', 'Ranger Lodge'], ['ballista', 'Ballista Keep']], mage: [['storm', 'Storm Spire'], ['sun', 'Sunstone Temple']], barracks: [['knights', 'Knights Hall'], ['druid', 'Druid Grove']], artillery: [['dragon', 'Dragon Mortar'], ['rune', 'Rune Bombard']] }[kind];
  const cells = [[1, null, 'Tier 1'], [2, null, 'Tier 2'], [3, null, 'Tier 3'], [3, br[0][0], br[0][1]], [3, br[1][0], br[1][1]]];
  return `<div class="row"><h3>${label}</h3><div class="cells">` + cells.map(([t, b, n], i) => `<div class="cell ${i > 2 ? 'br' : ''}"><svg viewBox="-70 -160 140 175" class="st-ink"><g>${tower(kind, t, b)}</g></svg><span>${n}</span></div>`).join('') + '</div></div>';
}

function styleVignette() {
  let s = rect(-200, -180, 400, 260, '#8fd05c', 0, '') + `<path d="M-220 40 Q0 -10 220 30" fill="none" stroke="#b98d55" stroke-width="58"/><path d="M-220 40 Q0 -10 220 30" fill="none" stroke="#e6cb8e" stroke-width="46"/>`;
  s += tree(-160, -60, 1) + bush(150, -80, .9) + `<g transform="translate(-40,-20)">${slot(0, 0)}${archer(3)}</g>` + `<g transform="translate(90,-30) scale(.9)">${mage(3)}</g>`;
  s += enemy('goblin', -110, 30, 1, 1, .8) + enemy('orc', 20, 22, 1, 1, .5) + enemy('slime', 140, 30, 1, 1, 1) + tree(170, 70, .9, 2);
  return s;
}

function svgWrap(inner, vb = `0 0 ${W} ${H}`, cls = '') { return `<svg viewBox="${vb}" class="${cls}" xmlns="${NS}">${inner}</svg>`; }

function build() {
  const $ = id => document.getElementById(id);
  $('names').innerHTML = namesSection();
  ['ink', 'soft', 'paper'].forEach(st => { $('style-' + st).innerHTML = svgWrap(styleVignette(), '-200 -180 400 260', 'st-' + st); });
  $('battle1').innerHTML = svgWrap(battleScene(1), undefined, 'st-ink');
  $('battle2').innerHTML = svgWrap(battleScene(2), undefined, 'st-ink');
  $('towers').innerHTML = sheet('archer', 'Archer') + sheet('mage', 'Mage') + sheet('barracks', 'Barracks') + sheet('artillery', 'Artillery');
  const en = [['goblin', 'Goblin', 'Basic, comes in crowds'], ['wolf', 'Dire wolf', 'Fast, low health'], ['orc', 'Orc guard', 'Armoured, shrugs off arrows'], ['slime', 'Slime', 'Splits in two when hit'], ['bat', 'Cave bat', 'Flies over soldiers'], ['shaman', 'Shaman', 'Heals nearby enemies'], ['troll', 'Troll', 'Tank, regenerates'], ['ogre', 'Ogre King', 'Boss of Honeymeadow']];
  $('enemies').innerHTML = en.map(([k, n, d]) => `<div class="cell"><svg viewBox="-60 -110 120 125" class="st-ink">${enemy(k, 0, 0, 1, k === 'ogre' ? .95 : 1.6)}</svg><span>${n}</span><em>${d}</em></div>`).join('');
  $('world').innerHTML = svgWrap(worldMap(false), undefined, 'st-ink');
  $('level').innerHTML = svgWrap(worldMap(true), undefined, 'st-ink');
  $('camp').innerHTML = svgWrap(campScreen(), undefined, 'st-ink');
  $('shop').innerHTML = svgWrap(shopScreen(), undefined, 'st-ink');
  const ms = [['owl', 'Professor Pip', 'A young owl wizard, clumsy and enthusiastic. Explains things, cheers you on, panics at bosses.'], ['badger', 'Sir Barnaby', 'A retired badger knight with one eye and many stories. Calm, dry humour, gives tactical tips.'], ['witch', 'Granny Mirabel', 'A hedge witch who runs the village tea house. Warm, a little nosy, brews your spells.']];
  $('mentors').innerHTML = ms.map(([k, n, d], i) => `<div class="cell"><svg viewBox="-60 -90 120 140" class="st-ink">${circ(0, 0, 56, gV('#f7ecd2'))}${MENTORS[k]()}</svg><span>${i + 1}. ${n}</span><em>${d}</em></div>`).join('');
  document.getElementById('defs').innerHTML = defsSvg();
}
document.fonts.ready.then(build);
