const PW = 720, PH = 1480, T = 72, COLS = 9, ROWS = 15, OX = 36, OY = 176;
const cx = c => OX + c * T + T / 2, cy = r => OY + r * T + T / 2;
const CORNERS = [[1, 0], [1, 3], [7, 3], [7, 6], [2, 6], [2, 10], [6, 10], [6, 13], [4, 13], [4, 14]];
const ROAD = new Set();
for (let i = 0; i < CORNERS.length - 1; i++) {
  const [a, b] = [CORNERS[i], CORNERS[i + 1]];
  const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  for (let k = 0; k <= n; k++) ROAD.add(`${a[0] + Math.sign(b[0] - a[0]) * k},${a[1] + Math.sign(b[1] - a[1]) * k}`);
}
const PTS = [[cx(1), OY - 20], ...CORNERS.map(([c, r]) => [cx(c), cy(r)])];
const SEG = [];
let TOTAL = 0;
for (let i = 0; i < PTS.length - 1; i++) { const l = Math.hypot(PTS[i + 1][0] - PTS[i][0], PTS[i + 1][1] - PTS[i][1]); SEG.push(l); TOTAL += l; }
function along(f) {
  let d = f * TOTAL;
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i]) { const t = d / SEG[i], a = PTS[i], b = PTS[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI]; }
    d -= SEG[i];
  }
  const z = PTS[PTS.length - 1]; return [z[0], z[1], 90];
}
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const chip = (x, y, w, h, label, on, col = K.pulse, size = 18) => R(x, y, w, h, { rx: h / 2, fill: on ? col : 'none', stroke: on ? col : K.panelE, 'stroke-width': 2 }) + Tx(x + w / 2, y + h / 2 + size * .36, label, size, { 'text-anchor': 'middle', fill: on ? '#0a0f1d' : K.mute });
const button = (x, y, w, h, label, col = K.pulse, size = 24, dark = true) => glow(x + w / 2, y + h / 2, w * .6, col, .18) + R(x, y, w, h, { rx: 16, fill: col }) + Tx(x + w / 2, y + h / 2 + size * .36, label, size, { 'text-anchor': 'middle', fill: dark ? '#0a0f1d' : K.text, 'font-weight': 700 });
const ghost = (x, y, w, h, label, col = K.text, size = 22) => R(x, y, w, h, { rx: 16, fill: 'none', stroke: col, 'stroke-width': 2.4 }) + Tx(x + w / 2, y + h / 2 + size * .36, label, size, { 'text-anchor': 'middle', fill: col, 'font-weight': 700 });
const card = (x, y, w, h, o = {}) => R(x, y, w, h, { rx: 20, fill: '#111a33', stroke: K.panelE, 'stroke-width': 2, ...o });
const sheet = y => R(0, y, PW, PH - y + 30, { rx: 28, fill: '#0c1328', stroke: K.panelE, 'stroke-width': 2 }) + R(330, y + 14, 60, 6, { rx: 3, fill: K.panelE });
const mute = (x, y, s, size = 15, o = {}) => Tx(x, y, s, size, { fill: K.mute, 'font-weight': 500, ...o });
const statusBar = () => Tx(48, 34, '9:41', 18, { fill: K.mute }) + R(620, 20, 40, 16, { rx: 4, fill: 'none', stroke: K.mute, 'stroke-width': 2 }) + R(623, 23, 28, 10, { rx: 2, fill: K.mute });

function board() {
  let s = R(0, 0, PW, PH, { fill: K.bg });
  const rnd = rng(9);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = OX + c * T, y = OY + r * T;
    if (ROAD.has(`${c},${r}`)) continue;
    const dim = rnd() < .08;
    s += R(x + 3, y + 3, T - 6, T - 6, { rx: 9, fill: dim ? '#0d1325' : K.tile, stroke: dim ? '#141c33' : K.tileE, 'stroke-width': 1.5 });
    if (!dim) s += Ci(x + T / 2, y + T / 2, 1.6, { fill: '#26345c' });
  }
  const d = 'M' + PTS.map(p => p.join(' ')).join(' L');
  s += Pa(d, { fill: 'none', stroke: K.roadE, 'stroke-width': T - 4, 'stroke-linejoin': 'round' });
  s += Pa(d, { fill: 'none', stroke: K.road, 'stroke-width': T - 10, 'stroke-linejoin': 'round' });
  for (let f = .03; f < .97; f += .055) { const [x, y, a] = along(f); s += G(x, y, Pa('M-5 -6 L2 0 L-5 6', { fill: 'none', stroke: '#2b3a68', 'stroke-width': 2.4, 'stroke-linecap': 'round' }), a); }
  s += G(cx(1), OY + 10, glow(0, 0, 50, K.red, .45) + Ci(0, 0, 22, { fill: 'none', stroke: K.red, 'stroke-width': 3, 'stroke-dasharray': '6 5' }) + Ci(0, 0, 11, { fill: '#3a0b16', stroke: K.red, 'stroke-width': 2 }));
  s += G(cx(4), cy(14), glow(0, 0, 70, K.core, .4) + Pa(poly(6, 30, Math.PI / 6), { fill: '#06202a', stroke: K.core, 'stroke-width': 4 }) + Pa(poly(6, 16, Math.PI / 6), { fill: K.core }) + Pa(poly(6, 40, Math.PI / 6), { fill: 'none', stroke: K.core, 'stroke-width': 1.5, opacity: .5 }));
  return s;
}

const TOWERS_ON = [[2, 2, 'pulse', 2], [4, 2, 'burst', 1], [6, 4, 'stasis', 2], [5, 5, 'needle', 3], [3, 7, 'pulse', 3, 'prism'], [1, 8, 'burst', 3, 'nova'], [3, 9, 'stasis', 1], [5, 11, 'needle', 2], [5, 12, 'pulse', 1], [8, 7, 'burst', 2]];
const WAVE = [[.16, 'bulwark', .9], [.2, 'drone', 1], [.235, 'bulwark', .6], [.27, 'drone', .7], [.31, 'bulwark', 1], [.35, 'bulwark', .8], [.395, 'drone', .4], [.43, 'bulwark', .9], [.47, 'mender', .7], [.5, 'bulwark', .3], [.54, 'dart', .5], [.6, 'bulwark', .85], [.66, 'drone', .5], [.73, 'bulwark', .6], [.79, 'drone', .3]];
const DROPS = [[.255, 'bulwark', 'c'], [.33, 'drone', 'c'], [.41, 'bulwark', 'c'], [.52, 'bulwark', 'r'], [.565, 'drone', 'c'], [.70, 'bulwark', 'c']];

function mapLayer(mode) {
  let s = board();
  const foes = mode === 2 ? [...WAVE, [.09, 'aegis', .95]] : WAVE;
  const pos = foes.map(([f, k, h]) => { const [x, y, a] = along(f); return { x, y, a, k, h }; });
  for (const [c, r, k, t, b] of TOWERS_ON) {
    const x = cx(c), y = cy(r);
    let best = null, bd = 1e9;
    for (const e of pos) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
    s += G(x, y, tower(k, t, b, best ? Math.atan2(best.y - y, best.x - x) * 180 / Math.PI + 90 : 0));
  }
  if (mode === 2) {
    const [hx, hy] = along(.31);
    s += Ci(hx, hy, 96, { fill: K.stasis, 'fill-opacity': .12, stroke: K.stasis, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' });
    const [bx, by] = along(.54);
    s += glow(bx, by, 90, K.burst, .45) + Ci(bx, by, 62, { fill: 'none', stroke: K.burst, 'stroke-width': 3 });
  }
  for (const e of pos) s += enemy(e.k, e.x, e.y, e.k === 'dart' ? e.a : 0, e.h);
  for (const [f, src, rar] of DROPS) {
    const [x, y] = along(f), ox = (f * 997 % 1 - .5) * 30;
    s += matIcon(src, rar, x + ox, y + 26, .72) + Tx(x + ox + 18, y + 12, '+1', 15, { fill: RAR[rar][1], 'font-weight': 800 });
  }
  const shot = (c, r, f, col) => { const [ex, ey] = along(f); const x = cx(c), y = cy(r); return Pa(`M${x + (ex - x) * .55} ${y + (ey - y) * .55} L${x + (ex - x) * .75} ${y + (ey - y) * .75}`, { stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }); };
  s += shot(2, 2, .2, K.pulse) + shot(3, 7, .47, K.pulse) + shot(5, 12, .66, K.pulse);
  const [nx, ny] = along(.6);
  s += Pa(`M${cx(5)} ${cy(11)} L${nx} ${ny}`, { stroke: K.needle, 'stroke-width': 2, opacity: .9 }) + glow(nx, ny, 22, K.needle, .7);
  const [ox, oy] = along(.35);
  s += glow(ox, oy, 34, K.burst, .5) + Ci(ox, oy, 22, { fill: 'none', stroke: K.burst, 'stroke-width': 2.5 });
  return s;
}

function hudTop(mode) {
  let s = statusBar();
  s += R(20, 52, 680, 66, { rx: 20, fill: '#0f1730', stroke: K.panelE, 'stroke-width': 2 });
  s += ICON.core(52, 85, 1.3) + Tx(76, 93, '18', 26) + ICON.coin(140, 85, 1.3) + Tx(164, 93, mode === 2 ? '1 240' : '340', 26);
  if (mode === 2) s += R(240, 71, 76, 30, { rx: 15, fill: K.coin }) + Tx(278, 92, 'x2 6s', 16, { 'text-anchor': 'middle', fill: '#0a0f1d', 'font-weight': 700 });
  s += ICON.wave(352, 85, 1.1) + Tx(374, 93, 'Wave 4', 24) + Tx(466, 93, '/ 30', 20, { fill: K.mute });
  s += R(560, 64, 60, 42, { rx: 12, fill: K.pulse }) + Tx(590, 93, 'x2', 22, { 'text-anchor': 'middle', fill: '#0a0f1d', 'font-weight': 800 });
  s += R(630, 64, 56, 42, { rx: 12, fill: 'none', stroke: K.panelE, 'stroke-width': 2 }) + ICON.pause(658, 85, 1);
  s += R(36, 132, 648, 6, { rx: 3, fill: '#1a2442' }) + R(36, 132, 648 * .38, 6, { rx: 3, fill: K.red });
  s += mute(36, 162, 'Next') + enemy('bulwark', 92, 156, 0, null, .6) + Tx(108, 162, '10', 16) + enemy('drone', 150, 156, 0, null, .7) + Tx(166, 162, '6', 16);
  s += R(470, 144, 214, 28, { rx: 14, fill: '#0f1730', stroke: K.panelE, 'stroke-width': 1.5 }) + ICON.bag(492, 158, .8) + Tx(508, 164, '23', 16);
  s += matIcon('bulwark', 'c', 560, 158, .36) + Tx(572, 164, '18', 14, { fill: RAR.c[1] }) + matIcon('bulwark', 'r', 622, 158, .36) + Tx(634, 164, '1', 14, { fill: RAR.r[1] });
  return s;
}
function zoomButtons() {
  return R(640, 1050, 52, 186, { rx: 26, fill: 'rgba(15,23,48,.92)', stroke: K.panelE, 'stroke-width': 2 }) + ICON.plus(666, 1082, 1.1) + ICON.minus(666, 1143, 1.1) + R(650, 1112, 32, 2, { fill: K.panelE }) + R(650, 1172, 32, 2, { fill: K.panelE }) + ICON.fit(666, 1204, 1);
}
function abilityBar() {
  let s = R(0, 1268, PW, 212, { fill: '#070b16' }) + R(0, 1268, PW, 2, { fill: K.panelE });
  const ab = [['barrage', 'Barrage', K.burst, 0, ''], ['halt', 'Halt', K.stasis, .4, '12s'], ['harvest', 'Harvest', K.coin, 0, '']];
  ab.forEach(([k, n, col, cd, lab], i) => {
    const x = 84 + i * 124, y = 1340;
    s += Ci(x, y, 44, { fill: '#0f1730', stroke: cd === 0 ? col : '#2a375f', 'stroke-width': 3 }) + ICON[k](x, y, 1.5, col);
    if (cd > 0) { const a = cd * 2 * Math.PI; s += Pa(`M${x} ${y} L${x} ${y - 44} A44 44 0 ${cd > .5 ? 1 : 0} 1 ${x + 44 * Math.sin(a)} ${y - 44 * Math.cos(a)} Z`, { fill: 'rgba(5,8,15,.72)' }) + Tx(x, y + 8, lab, 22, { 'text-anchor': 'middle' }); }
    s += mute(x, y + 74, n, 17, { 'text-anchor': 'middle' });
  });
  s += button(440, 1300, 248, 80, 'Next wave', K.red, 26, false) + R(560, 1388, 128, 34, { rx: 17, fill: '#0f1730', stroke: K.coin, 'stroke-width': 2 }) + ICON.coin(584, 1405, .8) + Tx(600, 1412, '+24', 18, { fill: K.coin });
  return s;
}
function battle(mode) {
  let s = mapLayer(mode) + hudTop(mode);
  if (mode === 0) s += zoomButtons() + abilityBar();
  if (mode === 1) s += buildSheet();
  if (mode === 2) s += infoSheet();
  return s;
}
function battleZoom() {
  const sc = 1.9, wx = cx(4.5), wy = cy(6.2), sy = OY + 540;
  let s = R(0, 0, PW, PH, { fill: K.bg }) + `<clipPath id="zclip"><rect x="0" y="${OY - 4}" width="${PW}" height="1088"/></clipPath>`;
  s += `<g clip-path="url(#zclip)"><g transform="translate(${360 - sc * wx},${sy - sc * wy}) scale(${sc})">${mapLayer(0)}</g></g>`;
  s += hudTop(0) + zoomButtons() + abilityBar();
  const mx = 500, my = 196, mw = 150, mt = mw / 9;
  s += R(mx - 8, my - 8, mw + 16, mt * 15 + 16, { rx: 14, fill: 'rgba(7,11,22,.9)', stroke: K.panelE, 'stroke-width': 2 });
  for (let r = 0; r < 15; r++) for (let c = 0; c < 9; c++) s += R(mx + c * mt + .8, my + r * mt + .8, mt - 1.6, mt - 1.6, { rx: 2, fill: ROAD.has(`${c},${r}`) ? '#05080f' : K.tile });
  for (const [c, r, k] of TOWERS_ON) s += R(mx + c * mt + 3, my + r * mt + 3, mt - 6, mt - 6, { rx: 2, fill: K[k] });
  const vw = PW / sc / T * mt, vh = 1088 / sc / T * mt, vx = mx + ((wx - OX) / T) * mt - vw / 2, vy = my + ((wy - OY) / T) * mt - vh / 2;
  s += R(vx, vy, vw, vh, { rx: 3, fill: 'rgba(53,224,255,.1)', stroke: K.pulse, 'stroke-width': 2 });
  s += R(150, 1172, 420, 56, { rx: 28, fill: 'rgba(7,11,22,.92)', stroke: K.panelE, 'stroke-width': 2 }) + ICON.pinch(190, 1200, .9, K.pulse) + mute(222, 1206, 'Pinch to zoom, double tap to fit', 17, { fill: K.text });
  return s;
}
function buildSheet() {
  const c = 3, r = 4, x = cx(c), y = cy(r);
  let s = Ci(x, y, 190, { fill: K.pulse, 'fill-opacity': .07, stroke: K.pulse, 'stroke-width': 2, 'stroke-dasharray': '8 6' });
  s += R(OX + c * T + 3, OY + r * T + 3, T - 6, T - 6, { rx: 9, fill: '#14304a', stroke: K.pulse, 'stroke-width': 3 }) + `<g opacity=".55">${G(x, y, tower('pulse', 1, null, 0))}</g>`;
  s += sheet(1080) + Tx(36, 1140, 'Build', 26) + mute(684, 1140, 'Tile C4', 18, { 'text-anchor': 'end' });
  [['pulse', 'Pulse', 70, 'Fast single shots'], ['burst', 'Burst', 120, 'Area damage'], ['stasis', 'Stasis', 100, 'Slows enemies'], ['needle', 'Needle', 150, 'Long range']].forEach(([k, n, cost, d], i) => {
    const bx = 24 + i * 170, by = 1162, on = i === 0;
    s += R(bx, by, 158, 210, { rx: 18, fill: on ? '#0f2a3d' : '#111a33', stroke: on ? K[k] : K.panelE, 'stroke-width': on ? 3 : 2 }) + G(bx + 79, by + 58, tower(k, 1, null, 0));
    s += Tx(bx + 79, by + 122, n, 22, { 'text-anchor': 'middle', fill: K[k] }) + mute(bx + 79, by + 148, d, 14, { 'text-anchor': 'middle' });
    s += R(bx + 24, by + 162, 110, 34, { rx: 17, fill: '#0a0f1d' }) + ICON.coin(bx + 48, by + 179, .8) + Tx(bx + 66, by + 186, cost, 18, { fill: K.coin });
  });
  return s + mute(PW / 2, 1420, 'Tap again to build, tap elsewhere to cancel', 15, { 'text-anchor': 'middle' });
}
function infoSheet() {
  const x = cx(5), y = cy(5);
  let s = Ci(x, y, 250, { fill: K.needle, 'fill-opacity': .06, stroke: K.needle, 'stroke-width': 2, 'stroke-dasharray': '8 6' }) + R(OX + 5 * T + 1, OY + 5 * T + 1, T - 2, T - 2, { rx: 11, fill: 'none', stroke: K.needle, 'stroke-width': 3 });
  s += sheet(1040) + R(24, 1078, 96, 96, { rx: 18, fill: '#111a33', stroke: K.panelE, 'stroke-width': 2 }) + G(72, 1126, tower('needle', 3, null, 0), 0, 1.1);
  s += Tx(140, 1112, 'Needle', 28, { fill: K.needle }) + mute(254, 1112, 'tier 3', 18) + mute(140, 1146, '62 kills, 4 210 damage', 16);
  s += ghost(560, 1084, 136, 50, 'Sell 160', K.red, 18);
  [['Damage', '96'], ['Rate', '0.6 / s'], ['Range', '3.5'], ['Crit', '15%']].forEach(([k, v], i) => { s += mute(140 + i * 140, 1176, k, 14) + Tx(140 + i * 140, 1200, v, 20); });
  s += mute(24, 1238, 'Target');
  ['First', 'Last', 'Strong', 'Weak', 'Close'].forEach((t, i) => { s += chip(24 + i * 135, 1250, 125, 40, t, i === 2, K.needle, 17); });
  s += mute(24, 1324, 'Choose a specialisation');
  [['spike', 'Spike', 'Shots pierce through a line'], ['hunter', 'Hunter', 'Marks the strongest, big crits']].forEach(([b, n, d], i) => {
    const bx = 24 + i * 340, by = 1336;
    s += card(bx, by, 328, 120) + G(bx + 54, by + 60, tower('needle', 3, b, 0), 0, .95) + Tx(bx + 104, by + 42, n, 22, { fill: K.needle }) + mute(bx + 104, by + 68, d, 14);
    s += R(bx + 104, by + 80, 100, 30, { rx: 15, fill: '#0a0f1d' }) + ICON.coin(bx + 124, by + 95, .7) + Tx(bx + 140, by + 101, '300', 17, { fill: K.coin });
  });
  return s;
}

function results() {
  let s = mapLayer(0) + R(0, 0, PW, PH, { fill: 'rgba(3,5,12,.84)' }) + statusBar();
  s += glow(360, 250, 260, K.pulse, .25) + Tx(360, 170, '1-3  BULWARK GATE', 20, { 'text-anchor': 'middle', fill: K.pulse, 'letter-spacing': 3 }) + Tx(360, 232, 'Level cleared', 46, { 'text-anchor': 'middle', 'font-weight': 800 });
  s += ICON.star(270, 310, 2.6) + ICON.star(360, 292, 3.2) + ICON.star(450, 310, 2.6);
  [['Waves', '30 / 30'], ['Core', '18 / 20'], ['Kills', '1 204']].forEach(([k, v], i) => { s += mute(150 + i * 210, 384, k, 15, { 'text-anchor': 'middle' }) + Tx(150 + i * 210, 414, v, 24, { 'text-anchor': 'middle' }); });
  s += card(24, 450, 672, 96) + ICON.credit(80, 498, 1.8) + mute(122, 492, 'Credits', 18) + Tx(122, 526, '+1 840', 30, { fill: K.credit, 'font-weight': 800 });
  s += mute(672, 492, '3 stars  +500', 15, { 'text-anchor': 'end' }) + mute(672, 516, 'Modifiers  +25%', 15, { 'text-anchor': 'end' });
  s += Tx(36, 600, 'Materials', 22) + mute(684, 600, 'Kept even on defeat', 15, { 'text-anchor': 'end' });
  const got = [['bulwark', 'c', 'Plating', 46], ['drone', 'c', 'Scrap', 21], ['mender', 'c', 'Nanite', 6], ['bulwark', 'r', 'Alloy core', 2, true], ['aegis', 'e', 'Aegis plate', 3], ['drone', 'r', 'Drone chip', 1]];
  got.forEach(([src, rar, n, q, isNew], i) => {
    const x = 24 + (i % 3) * 228, y = 620 + Math.floor(i / 3) * 196, col = RAR[rar][1];
    s += card(x, y, 216, 180, { stroke: rar === 'c' ? K.panelE : col }) + matIcon(src, rar, x + 108, y + 66, 1.5);
    s += Tx(x + 108, y + 132, n, 18, { 'text-anchor': 'middle' }) + Tx(x + 108, y + 160, 'x' + q, 20, { 'text-anchor': 'middle', fill: col, 'font-weight': 800 });
    if (isNew) s += R(x + 140, y + 12, 64, 26, { rx: 13, fill: col }) + Tx(x + 172, y + 31, 'NEW', 14, { 'text-anchor': 'middle', fill: '#0a0f1d', 'font-weight': 800 });
  });
  s += card(24, 1016, 672, 90, { fill: '#0f1a2e' }) + mute(48, 1052, 'Rare chances on this level') + Tx(48, 1084, 'Alloy core 3% per Bulwark, Hex Prism 0.5% per boss', 17);
  s += ghost(24, 1300, 250, 84, 'Replay', K.text, 24) + button(290, 1300, 406, 84, 'Continue', K.pulse, 28);
  return s;
}

function navBar(active) {
  let s = R(0, 1356, PW, 124, { fill: '#070b16' }) + R(0, 1356, PW, 2, { fill: K.panelE });
  [['map', 'Sectors'], ['lab', 'Research'], ['mats', 'Materials'], ['daily', 'Daily'], ['gear', 'Settings']].forEach(([k, n], i) => {
    const x = 72 + i * 144, on = i === active;
    if (on) s += R(x - 60, 1370, 120, 84, { rx: 18, fill: '#13203f' });
    s += ICON[k](x, 1400, 1.25, on ? K.pulse : K.mute) + Tx(x, 1440, n, 16, { 'text-anchor': 'middle', fill: on ? K.pulse : K.mute, 'font-weight': on ? 700 : 500 });
    if (k === 'daily') s += Ci(x + 18, 1386, 7, { fill: K.red });
  });
  return s;
}
function topBar(title) {
  let s = statusBar() + Tx(36, 104, title, 34, { 'font-weight': 800 });
  s += R(400, 72, 118, 46, { rx: 23, fill: '#0f1730', stroke: K.panelE, 'stroke-width': 2 }) + ICON.star(426, 95, 1) + Tx(446, 103, '11', 22);
  s += R(528, 72, 160, 46, { rx: 23, fill: '#0f1730', stroke: K.panelE, 'stroke-width': 2 }) + ICON.credit(554, 95, 1) + Tx(574, 103, '24 510', 22, { fill: K.credit });
  return s;
}

const LEVELS = [['Drone Run', 'drone', 'monolith'], ['Dart Alley', 'dart', 'swarmcore'], ['Bulwark Gate', 'bulwark', 'aegis'], ['Glider Lane', 'glider', 'phaser'], ['Split Field', 'splitter', 'fission'], ['Iron March', 'brute', 'colossus']];
const LV = [[200, 1220], [360, 1150], [520, 1080], [440, 960], [260, 900], [380, 790], [380, 600], [220, 530], [320, 420], [500, 380], [580, 270], [420, 200]];
function sectors(modal) {
  let s = R(0, 0, PW, PH, { fill: K.bg });
  const rnd = rng(3);
  for (let i = 0; i < 70; i++) s += Ci(rnd() * PW, rnd() * 1300, rnd() * 1.6 + .4, { fill: '#2a3764' });
  for (let x = 0; x <= PW; x += 60) s += R(x, 0, 1, 1356, { fill: '#121a30' });
  for (let y = 0; y <= 1356; y += 60) s += R(0, y, PW, 1, { fill: '#121a30' });
  s += R(24, 680, 672, 2, { fill: K.panelE }) + Tx(36, 718, 'Sector 1', 18, { fill: K.pulse }) + Tx(36, 744, 'The Outer Grid', 26) + mute(684, 718, '11 / 18 stars', 16, { 'text-anchor': 'end' });
  s += Tx(36, 170, 'Sector 2', 18, { fill: K.stasis }) + Tx(36, 196, 'The Prism Fields', 26, { fill: K.mute }) + mute(684, 170, 'Clear 1-6 to open', 16, { 'text-anchor': 'end' });
  s += Pa('M' + LV.map(p => p.join(' ')).join(' L'), { fill: 'none', stroke: '#24315a', 'stroke-width': 4, 'stroke-dasharray': '10 8' });
  const st = [3, 3, 2, 3];
  LV.forEach(([x, y], i) => {
    const done = i < 4, cur = i === 4, lock = i > 4, col = i < 6 ? K.pulse : K.stasis;
    if (cur) s += glow(x, y, 80, col, .45);
    s += Pa(poly(6, 44, Math.PI / 6), { transform: `translate(${x},${y})`, fill: lock ? '#0f1527' : '#0f1d36', stroke: lock ? '#24315a' : col, 'stroke-width': cur ? 5 : 3 });
    if (lock) s += ICON.lock(x, y + 2, 1.2);
    else { const lv = LEVELS[i]; s += enemy(lv[1], x, y + 2, lv[1] === 'dart' ? -90 : 0, null, 1.2); }
    s += Tx(x, y - 52, i < 6 ? `1-${i + 1}` : `2-${i - 5}`, 16, { 'text-anchor': 'middle', fill: lock ? '#3d4a72' : col });
    if (done) s += [0, 1, 2].map(k => ICON.star(x - 22 + k * 22, y + 64, .85, k < st[i])).join('');
    if (cur) s += R(x + 50, y - 20, 70, 36, { rx: 18, fill: col }) + Tx(x + 85, y + 5, 'Next', 17, { 'text-anchor': 'middle', fill: '#0a0f1d', 'font-weight': 800 });
  });
  s += R(0, 0, PW, 128, { fill: K.bg }) + topBar('Sectors') + navBar(0);
  if (modal) s += R(0, 0, PW, PH, { fill: 'rgba(3,5,12,.72)' }) + levelSheet();
  return s;
}
function levelSheet() {
  let s = sheet(300);
  s += Tx(36, 370, '1-3', 20, { fill: K.pulse }) + Tx(36, 410, 'Bulwark Gate', 36, { 'font-weight': 800 });
  s += [0, 1, 2].map(k => ICON.star(48 + k * 34, 448, 1.2, k < 2)).join('') + mute(170, 455, 'Best 2 stars, 30 waves', 16);
  s += card(24, 480, 324, 150) + mute(44, 512, 'Mostly') + enemy('bulwark', 92, 568, 0, null, 2) + Tx(150, 562, 'Bulwark', 24, { fill: ENEMY.bulwark.c }) + mute(150, 590, 'Armoured, about', 14) + mute(150, 610, '70% of enemies', 14);
  s += card(372, 480, 324, 150, { stroke: '#4a3a6a' }) + mute(392, 512, 'Boss every 10 waves') + enemy('aegis', 440, 572, 0, null, 1.2) + Tx(500, 562, 'Aegis', 24, { fill: '#9fb2ff' }) + mute(500, 590, 'Shield blocks', 14) + mute(500, 610, 'the first hits', 14);
  s += Tx(36, 676, 'Drops', 22) + mute(684, 676, 'Chance per kill', 15, { 'text-anchor': 'end' });
  const drops = [['bulwark', 'c', 'Plating', 'Bulwark', '60%'], ['bulwark', 'r', 'Alloy core', 'Bulwark', '3%'], ['drone', 'c', 'Scrap', 'Drone', '60%'], ['aegis', 'e', 'Aegis plate', 'Aegis boss', '100%'], [null, 'l', 'Hex Prism', 'any boss', '0.5%']];
  drops.forEach(([src, rar, n, from, ch], i) => {
    const y = 696 + i * 78, col = RAR[rar][1];
    s += R(24, y, 672, 66, { rx: 16, fill: '#111a33', stroke: rar === 'c' ? K.panelE : col, 'stroke-opacity': .6, 'stroke-width': 2 });
    s += matIcon(src || 'drone', rar, 66, y + 33, 1.05) + Tx(104, y + 30, n, 19) + Tx(104, y + 52, RAR[rar][0], 14, { fill: col, 'font-weight': 600 }) + mute(300, y + 52, 'from ' + from, 14);
    s += Tx(672, y + 41, ch, 22, { 'text-anchor': 'end', fill: col });
  });
  s += Tx(36, 1112, 'Modifiers', 22) + mute(684, 1112, '2 active', 15, { 'text-anchor': 'end' });
  [['Overdrive', '+25% credits', true], ['Glass core', '+60% credits', false], ['Hoarders', '+30% drops', true], ['Silence', '+30% credits', false]].forEach(([n, r, on], i) => {
    const x = 24 + (i % 2) * 340, y = 1128 + Math.floor(i / 2) * 64;
    s += R(x, y, 332, 54, { rx: 14, fill: on ? '#102236' : '#111a33', stroke: on ? K.credit : K.panelE, 'stroke-width': 2 });
    s += R(x + 16, y + 15, 24, 24, { rx: 7, fill: on ? K.credit : 'none', stroke: on ? K.credit : '#3a4870', 'stroke-width': 2.2 }) + (on ? ICON.check(x + 28, y + 27, .75, '#0a0f1d') : '');
    s += Tx(x + 54, y + 34, n, 18) + Tx(x + 316, y + 34, r, 14, { 'text-anchor': 'end', fill: K.credit });
  });
  s += ghost(24, 1268, 250, 84, 'Endless', K.text, 24) + ICON.inf(66, 1310, 1) + mute(149, 1342, 'best wave 37', 13, { 'text-anchor': 'middle' });
  s += button(290, 1268, 406, 84, 'Play', K.pulse, 30);
  return s;
}

function researchTabs(on) { return chip(24, 140, 330, 50, 'Star tree', on === 0, K.star, 20) + chip(366, 140, 330, 50, 'Lab', on === 1, K.credit, 20); }
function starTree() {
  let s = R(0, 0, PW, PH, { fill: K.bg }) + topBar('Research') + researchTabs(0);
  [['Pulse', K.pulse], ['Burst', K.burst], ['Stasis', K.stasis], ['Needle', K.needle], ['Core', K.coin]].forEach(([n, c], i) => { s += chip(24 + i * 136, 210, 128, 42, n, i === 1, c, 17); });
  s += card(24, 272, 672, 150) + glow(110, 347, 90, K.burst, .25) + G(110, 347, tower('burst', 3, null, 20), 0, 1.35);
  s += Tx(210, 330, 'Burst', 28, { fill: K.burst, 'font-weight': 800 }) + mute(210, 360, 'Stars unlock the big early boosts.', 16) + Tx(210, 398, '6 of 15 points', 16) + R(360, 386, 300, 12, { rx: 6, fill: '#0a0f1d' }) + R(360, 386, 120, 12, { rx: 6, fill: K.burst });
  const ups = [['Heavier shells', '+8% damage per point', 3], ['Wider blast', '+6% blast radius per point', 2], ['Quick loader', '+5% fire rate per point', 1], ['Cheap casings', '-5% build cost per point', 0], ['Aftershock', 'Blasts leave burning ground', 0]];
  ups.forEach(([n, d, lvl], i) => {
    const y = 442 + i * 150, full = lvl === 3, next = !full && (i === 0 || ups[i - 1][2] > 0);
    s += card(24, y, 672, 136, i === 2 ? { stroke: K.burst, 'stroke-width': 3 } : {}) + Tx(48, y + 44, n, 22) + mute(48, y + 72, d, 16);
    for (let k = 0; k < 3; k++) s += R(48 + k * 44, y + 92, 36, 12, { rx: 6, fill: k < lvl ? K.burst : '#0a0f1d', stroke: k < lvl ? K.burst : '#2a375f', 'stroke-width': 1.5 });
    if (full) s += R(560, y + 46, 112, 44, { rx: 22, fill: 'none', stroke: K.green, 'stroke-width': 2 }) + Tx(616, y + 75, 'Max', 18, { 'text-anchor': 'middle', fill: K.green });
    else if (next) s += R(540, y + 42, 132, 52, { rx: 16, fill: 'none', stroke: K.star, 'stroke-width': 2.4 }) + ICON.star(584, y + 68, .9) + Tx(604, y + 76, lvl + 2, 22, { fill: K.star });
    else s += ICON.lock(616, y + 68, 1.4);
  });
  return s + mute(PW / 2, 1314, 'Reset is free and gives every star back', 15, { 'text-anchor': 'middle' }) + navBar(1);
}

const BR = [['pulse', K.pulse], ['burst', K.burst], ['stasis', K.stasis], ['needle', K.needle], ['eco', K.credit], ['ability', K.coin]];
const DONE = [5, 7, 2, 2, 4, 1], ANG = [-90, -36, 36, 90, 144, -144];
const LAB = (() => {
  const nodes = [{ x: 0, y: 0, b: -1, t: 'root', st: 2 }], links = [];
  const rnd = rng(21);
  BR.forEach(([, col], bi) => {
    const a = ANG[bi] * Math.PI / 180;
    const ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    let prev = 0;
    for (let i = 0; i < 15; i++) {
      const d = 70 + i * 46;
      const t = i % 5 === 4 ? (i === 14 ? 'leg' : 'epic') : i % 2 ? 'rare' : 'c';
      const st = i < DONE[bi] ? 2 : i === DONE[bi] ? 1 : 0;
      nodes.push({ x: ux * d, y: uy * d, b: bi, t, st, sp: true, i });
      const id = nodes.length - 1;
      links.push([prev, id]);
      prev = id;
      if (i % 2 === 1 && i < 14) {
        let sp = id;
        const side = (i % 4 === 1 ? 1 : -1), len = 2 + Math.floor(rnd() * 3);
        for (let k = 1; k <= len; k++) {
          const bx = ux * (d + k * 14) + px * side * k * 38, by = uy * (d + k * 14) + py * side * k * 38;
          nodes.push({ x: bx, y: by, b: bi, t: k === len && rnd() < .4 ? 'rare' : 'c', st: st === 2 && k === 1 ? 2 : st === 2 && k === 2 ? 1 : 0 });
          links.push([sp, nodes.length - 1]);
          sp = nodes.length - 1;
        }
      }
    }
  });
  return { nodes, links };
})();
function labGraph(sel) {
  let s = '';
  for (const [a, b] of LAB.links) {
    const A = LAB.nodes[a], B = LAB.nodes[b], col = B.b >= 0 ? BR[B.b][1] : K.text;
    s += Pa(`M${A.x} ${A.y} L${B.x} ${B.y}`, { stroke: B.st === 2 ? col : '#24315a', 'stroke-width': B.st === 2 ? 3 : 2, opacity: B.st === 2 ? .8 : 1 });
  }
  LAB.nodes.forEach((n, i) => {
    const col = n.b >= 0 ? BR[n.b][1] : K.text;
    const r = n.t === 'root' ? 22 : n.t === 'leg' ? 20 : n.t === 'epic' ? 16 : n.t === 'rare' ? 11 : 8;
    const fill = n.st === 2 ? col : '#0d1427', stroke = n.st === 0 ? (n.t === 'leg' ? '#6b5a1f' : '#2a375f') : col;
    if (n.st === 1) s += glow(n.x, n.y, r * 2.6, col, .4);
    if (n.t === 'leg') s += glow(n.x, n.y, 40, K.star, .3);
    s += n.t === 'c' ? Ci(n.x, n.y, r, { fill, stroke, 'stroke-width': 2.5 }) : Pa(poly(n.t === 'leg' ? 3 : 6, r, n.t === 'leg' ? -Math.PI / 2 : Math.PI / 6), { transform: `translate(${n.x},${n.y})`, fill, stroke, 'stroke-width': 3 });
    if (i === sel) s += Ci(n.x, n.y, r + 9, { fill: 'none', stroke: '#fff', 'stroke-width': 3 });
  });
  return s;
}
function labOverview() {
  let s = R(0, 0, PW, PH, { fill: K.bg }) + topBar('Research') + researchTabs(1);
  s += `<clipPath id="lclip"><rect x="0" y="206" width="${PW}" height="1150"/></clipPath><g clip-path="url(#lclip)"><g transform="translate(360,720) scale(.5)">${labGraph(-1)}</g></g>`;
  BR.forEach(([k, col], i) => { const a = ANG[i] * Math.PI / 180; const lx = 360 + Math.cos(a) * 150, ly = 720 + Math.sin(a) * 150; s += R(lx - 52, ly - 15, 104, 30, { rx: 15, fill: 'rgba(7,11,22,.9)', stroke: col, 'stroke-width': 1.5 }) + Tx(lx, ly + 6, { pulse: 'Pulse', burst: 'Burst', stasis: 'Stasis', needle: 'Needle', eco: 'Economy', ability: 'Abilities' }[k], 16, { 'text-anchor': 'middle', fill: col }); });
  const legend = [['c', 'Common'], ['rare', 'Rare'], ['epic', 'Boss relic'], ['leg', 'Hex Prism']];
  s += R(24, 1192, 672, 64, { rx: 32, fill: 'rgba(15,23,48,.95)', stroke: K.panelE, 'stroke-width': 2 });
  legend.forEach(([t, n], i) => {
    const x = 60 + i * 166, y = 1224, r = t === 'leg' ? 11 : t === 'epic' ? 10 : t === 'rare' ? 8 : 6;
    s += (t === 'c' ? Ci(x, y, r, { fill: '#0d1427', stroke: K.text, 'stroke-width': 2 }) : Pa(poly(t === 'leg' ? 3 : 6, r, t === 'leg' ? -Math.PI / 2 : Math.PI / 6), { transform: `translate(${x},${y})`, fill: '#0d1427', stroke: t === 'leg' ? K.star : K.text, 'stroke-width': 2 })) + mute(x + 20, y + 5, n, 15, { fill: K.text });
  });
  s += R(24, 1272, 672, 64, { rx: 32, fill: 'rgba(15,23,48,.95)', stroke: K.panelE, 'stroke-width': 2 }) + mute(52, 1311, `${LAB.nodes.length} nodes in 6 branches, drag and pinch`, 16, { fill: K.text }) + mute(668, 1311, `${LAB.nodes.filter(n => n.st === 2).length - 1} done`, 16, { 'text-anchor': 'end', fill: K.credit });
  return s + navBar(1);
}
function labDetail() {
  const target = LAB.nodes.findIndex(n => n.b === 1 && n.sp && n.i === 7);
  const n = LAB.nodes[target], sc = 1.5;
  let s = R(0, 0, PW, PH, { fill: K.bg }) + topBar('Research') + researchTabs(1);
  s += `<clipPath id="dclip"><rect x="0" y="206" width="${PW}" height="560"/></clipPath><g clip-path="url(#dclip)"><g transform="translate(${360 - n.x * sc},${486 - n.y * sc}) scale(${sc})">${labGraph(target)}</g></g>`;
  s += sheet(740) + Tx(36, 806, 'Burst, node 8 of 15', 18, { fill: K.burst }) + Tx(36, 846, 'Shaped charges IV', 32, { 'font-weight': 800 });
  s += mute(36, 884, '+4% Burst damage, +2% blast radius', 18, { fill: K.text }) + mute(36, 914, 'Opens 3 nodes, the next milestone needs a boss relic', 15);
  s += Tx(36, 966, 'Cost', 20);
  const cost = [['credit', null, 'Credits', '18 500', '24 510', true], ['bulwark', 'c', 'Plating', '40', '52', true], ['bulwark', 'r', 'Alloy core', '6', '3', false], ['drone', 'c', 'Scrap', '120', '412', true]];
  cost.forEach(([src, rar, nm, need, have, ok], i) => {
    const y = 984 + i * 70;
    s += R(24, y, 672, 60, { rx: 14, fill: '#111a33', stroke: ok ? K.panelE : K.red, 'stroke-width': 2 });
    s += (rar ? matIcon(src, rar, 60, y + 30, .9) : ICON.credit(60, y + 30, 1.4)) + Tx(96, y + 38, nm, 19);
    s += Tx(470, y + 38, have, 19, { 'text-anchor': 'end', fill: ok ? K.green : K.red }) + mute(480, y + 38, '/ ' + need, 19);
    if (!ok) s += R(584, y + 13, 100, 34, { rx: 17, fill: 'none', stroke: K.pulse, 'stroke-width': 2 }) + Tx(634, y + 36, 'Farm 1-3', 15, { 'text-anchor': 'middle', fill: K.pulse });
  });
  s += R(24, 1270, 672, 64, { rx: 16, fill: '#1a2442' }) + Tx(PW / 2, 1310, 'Need 3 more Alloy core', 20, { 'text-anchor': 'middle', fill: K.mute });
  return s + navBar(1);
}

function materials() {
  let s = R(0, 0, PW, PH, { fill: K.bg }) + topBar('Materials');
  ['All', 'Common', 'Rare', 'Epic', 'Legend'].forEach((t, i) => { s += chip(24 + i * 136, 140, 128, 42, t, i === 0, K.pulse, 16); });
  s += card(24, 200, 672, 96, { stroke: RAR.l[1], fill: '#1a1708' }) + matIcon(null, 'l', 78, 248, 1.4) + Tx(124, 240, 'Hex Prism', 22, { fill: RAR.l[1] }) + mute(124, 268, '0.5% from bosses, more past wave 50 in endless', 14) + Tx(672, 258, 'x1', 26, { 'text-anchor': 'end', fill: RAR.l[1] });
  s += Tx(36, 340, 'From enemies', 20) + mute(684, 340, 'Common, rare, best level', 14, { 'text-anchor': 'end' });
  const rows = [['drone', 'Drone', 412, 3, '1-1'], ['dart', 'Dart', 230, 1, '1-2'], ['bulwark', 'Bulwark', 52, 3, '1-3'], ['glider', 'Glider', 88, 0, '1-4'], ['splitter', 'Splitter', 41, 0, '1-5'], ['mender', 'Mender', 64, 1, '1-6'], ['brute', 'Brute', 12, 0, '1-6']];
  rows.forEach(([k, n, c, r, lv], i) => {
    const y = 356 + i * 82;
    s += R(24, y, 672, 72, { rx: 16, fill: '#111a33', stroke: K.panelE, 'stroke-width': 2 }) + enemy(k, 62, y + 36, k === 'dart' ? -90 : 0, null, 1.1) + Tx(98, y + 44, n, 19);
    s += matIcon(k, 'c', 260, y + 36, .8) + Tx(284, y + 44, fmt(c), 19, { fill: RAR.c[1] });
    s += matIcon(k, 'r', 400, y + 36, .8) + Tx(424, y + 44, r, 19, { fill: r ? RAR.r[1] : '#3d4a72' });
    s += R(580, y + 18, 96, 36, { rx: 18, fill: 'none', stroke: K.pulse, 'stroke-width': 2 }) + Tx(628, y + 42, lv, 16, { 'text-anchor': 'middle', fill: K.pulse });
  });
  s += Tx(36, 958, 'Boss relics', 20) + mute(684, 958, 'Always dropped by their boss', 14, { 'text-anchor': 'end' });
  const have = [4, 2, 3, 1, 0, 0];
  BOSSES.forEach(([k, n, rel], i) => {
    const x = 24 + (i % 3) * 228, y = 976 + Math.floor(i / 3) * 186;
    s += card(x, y, 216, 172, { stroke: have[i] ? '#4a3a6a' : K.panelE }) + matIcon(k, 'e', x + 108, y + 62, 1.4);
    s += Tx(x + 108, y + 124, rel, 17, { 'text-anchor': 'middle', fill: have[i] ? K.text : K.mute }) + Tx(x + 108, y + 152, have[i] ? 'x' + have[i] : 'not found', 16, { 'text-anchor': 'middle', fill: have[i] ? RAR.e[1] : '#3d4a72' });
  });
  return s + navBar(2);
}
function daily() {
  let s = R(0, 0, PW, PH, { fill: K.bg }) + topBar('Daily');
  s += card(24, 148, 672, 250) + Tx(48, 192, 'Login streak', 22) + Tx(672, 192, 'Day 4', 18, { 'text-anchor': 'end', fill: K.pulse });
  const rew = [['credit', '500'], ['drone', 'c', '20'], ['credit', '1k'], ['bulwark', 'r', '1'], ['credit', '2k'], ['dart', 'r', '2'], [null, 'e', '']];
  for (let d = 0; d < 7; d++) {
    const x = 44 + d * 92, got = d < 3, today = d === 3, rw = rew[d];
    s += R(x, 214, 80, 112, { rx: 16, fill: today ? '#0f2a3d' : '#0c1328', stroke: today ? K.pulse : got ? '#1f6b55' : K.panelE, 'stroke-width': today ? 3 : 2 });
    s += mute(x + 40, 240, `Day ${d + 1}`, 14, { 'text-anchor': 'middle' });
    if (d === 6) s += matIcon('colossus', 'e', x + 40, 278, .8) + Tx(x + 40, 314, 'Relic', 14, { 'text-anchor': 'middle', fill: RAR.e[1] });
    else if (rw[0] === 'credit') s += ICON.credit(x + 40, 278, 1.3) + Tx(x + 40, 314, rw[1], 15, { 'text-anchor': 'middle', fill: K.credit });
    else s += matIcon(rw[0], rw[1], x + 40, 278, .8) + Tx(x + 40, 314, 'x' + rw[2], 15, { 'text-anchor': 'middle', fill: RAR[rw[1]][1] });
    if (got) s += Ci(x + 72, 216, 11, { fill: K.green, stroke: K.bg, 'stroke-width': 3 }) + ICON.check(x + 72, 216, .6, '#0a0f1d');
  }
  s += button(196, 340, 328, 44, 'Claim day 4', K.pulse, 20);
  s += Tx(36, 452, 'Quests', 24) + mute(684, 452, 'New in 6 h 12 min', 16, { 'text-anchor': 'end' });
  const q = [['Destroy 300 drones', 214, 300, K.red, ['credit', '800']], ['Win a level with 3 stars', 1, 1, K.star, ['bulwark', 'r', '2']], ['Defeat 2 bosses', 1, 2, K.stasis, ['credit', '1 500']], ['Collect 100 Plating', 100, 100, K.pulse, ['drone', 'r', '1']]];
  q.forEach(([n, a, b, col, rw], i) => {
    const y = 476 + i * 150, done = a >= b;
    s += card(24, y, 672, 132, { stroke: done ? '#1f6b55' : K.panelE }) + R(24, y, 8, 132, { rx: 4, fill: col });
    s += Tx(52, y + 46, n, 21) + R(52, y + 72, 400, 14, { rx: 7, fill: '#0a0f1d' }) + R(52, y + 72, 400 * Math.min(1, a / b), 14, { rx: 7, fill: done ? K.green : col }) + mute(52, y + 112, `${a} / ${b}`, 16);
    const icon = rw[0] === 'credit' ? ICON.credit(522, y + 56, 1.1) + Tx(542, y + 64, rw[1], 19, { fill: K.credit }) : matIcon(rw[0], rw[1], 524, y + 56, .7) + Tx(546, y + 64, 'x' + rw[2], 19, { fill: RAR[rw[1]][1] });
    s += done ? R(492, y + 28, 184, 78, { rx: 16, fill: '#0f2a22', stroke: K.green, 'stroke-width': 2 }) + icon + Tx(584, y + 94, 'Claim', 16, { 'text-anchor': 'middle', fill: K.green }) : icon;
  });
  return s + navBar(3);
}

function rosterRow(kind, name, role, branches) {
  const cells = [[1, null, 'Tier 1', ''], [2, null, 'Tier 2', ''], [3, null, 'Tier 3', ''], [3, branches[0][0], branches[0][1], branches[0][2]], [3, branches[1][0], branches[1][1], branches[1][2]]];
  return `<div class="row"><div class="rh"><b style="color:${K[kind]}">${name}</b><span>${role}</span></div><div class="cells">` +
    cells.map(([t, b, n, d], i) => `<div class="cell ${i > 2 ? 'br' : ''}"><svg viewBox="-50 -50 100 100">${tower(kind, t, b, i * 25 - 30)}</svg><span>${n}</span>${d ? `<em>${d}</em>` : ''}</div>`).join('') + '</div></div>';
}
function phone(id, svg) { document.getElementById(id).innerHTML = `<svg viewBox="0 0 ${PW} ${PH}" xmlns="${NS}">${svg}</svg>`; }
function build() {
  phone('p-battle0', battle(0));
  phone('p-zoom', battleZoom());
  phone('p-battle1', battle(1));
  phone('p-battle2', battle(2));
  phone('p-results', results());
  phone('p-sectors', sectors(false));
  phone('p-level', sectors(true));
  phone('p-materials', materials());
  phone('p-star', starTree());
  phone('p-lab', labOverview());
  phone('p-labd', labDetail());
  phone('p-daily', daily());
  document.getElementById('roster').innerHTML =
    rosterRow('pulse', 'Pulse', 'Cheap, fast single shots. Hits flyers.', [['strobe', 'Strobe', 'Twin barrels, very fast'], ['prism', 'Prism', 'Shots bounce to 3 targets']]) +
    rosterRow('burst', 'Burst', 'Slow shells that explode in an area.', [['cluster', 'Cluster', 'Shells split into bomblets'], ['nova', 'Nova', 'Shockwave all around']]) +
    rosterRow('stasis', 'Stasis', 'Slows everything in range, little damage.', [['well', 'Gravity Well', 'Pulls enemies back'], ['shatter', 'Shatter', 'Slowed enemies take +40%']]) +
    rosterRow('needle', 'Needle', 'Very long range, big hits, slow.', [['spike', 'Spike', 'Pierces a whole line'], ['hunter', 'Hunter', 'Marks the strongest, crits']]);
  const en = [['drone', 'Drone', 'Basic, comes in numbers'], ['dart', 'Dart', 'Fast, fragile'], ['bulwark', 'Bulwark', 'Armoured, resists small hits'], ['splitter', 'Splitter', 'Breaks into two halves'], ['glider', 'Glider', 'Flies, ignores the road'], ['mender', 'Mender', 'Repairs enemies nearby'], ['brute', 'Brute', 'Heavy, slow, lots of health']];
  document.getElementById('enemies').innerHTML = en.map(([k, n, d]) => `<div class="cell"><svg viewBox="-60 -60 120 120">${enemy(k, 0, 0, k === 'dart' ? -90 : 0, null, 1.7)}</svg><span style="color:${ENEMY[k].c}">${n}</span><em>${d}</em><div class="mats"><div><svg viewBox="-24 -24 48 48">${matIcon(k, 'c')}</svg><i>${MATS[k][0][0]}</i></div><div><svg viewBox="-24 -24 48 48">${matIcon(k, 'r')}</svg><i class="r">${MATS[k][0][1]}</i></div></div></div>`).join('');
  document.getElementById('bosses').innerHTML = BOSSES.map(([k, n, rel], i) => `<div class="cell"><svg viewBox="-70 -70 140 140">${enemy(k, 0, 0, 0, null, 1.1)}</svg><span style="color:${ENEMY[k].c}">${n}</span><em>Boss of 1-${i + 1} ${LEVELS[i][0]}</em><div class="mats"><div><svg viewBox="-24 -24 48 48">${matIcon(k, 'e')}</svg><i class="e">${rel}</i></div></div></div>`).join('') +
    `<div class="cell"><svg viewBox="-70 -70 140 140">${matIcon(null, 'l', 0, 0, 2.4)}</svg><span style="color:${RAR.l[1]}">Hex Prism</span><em>Legendary, 0.5% from any boss, more deep in endless</em></div>`;
  document.getElementById('defs').innerHTML = [...DEFS.values()].join('');
}
document.fonts.ready.then(build);
