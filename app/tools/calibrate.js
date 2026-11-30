const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity });
for (const f of ['data.js', 'engine.js', 'meta.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX;

function buffsFor(stars, depth, infL) {
  const s = HX.Meta.fresh();
  let left = stars;
  const order = HX.STAR_TREE.filter(n => !n.root).sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
  for (let pass = 0; pass < 9; pass++) for (const n of order) if (!s.star[n.id] && n.cost <= left && HX.Meta.nodeState(s, 'star', n) === 'open') { s.star[n.id] = true; left -= n.cost; }
  const cap = 260 * Math.pow(1.56, depth - 1) + 1;
  if (depth > 0) for (const n of HX.LAB_TREE) if (!n.root && !n.inf) { let l = 0; for (;;) { s.lab[n.id] = l; if (l >= (n.max || 1) || HX.Meta.nodeCost(s, n).credits > cap) break; l++; } if (!l) delete s.lab[n.id]; }
  if (infL) for (const n of HX.LAB_TREE) if (n.inf && n.special !== 'speedMax') s.lab[n.id] = infL;
  return HX.Meta.buffs(s);
}
function wins(idx, B, seeds) {
  let w = 0;
  for (const seed of seeds) {
    const G = HX.Engine.create(idx, { buffs: B, seed });
    let acc = 0;
    while (!G.over && G.time < 4000) { HX.Engine.update(G, 1 / 30); acc += 1 / 30; if (acc >= .5) { acc = 0; HX.Bot.step(G); } G.ev.length = 0; }
    if (G.over === 'win') w++;
  }
  return w === seeds.length;
}
const stages = {
  2: [[24, 6, 0], [25, 6, 1], [26, 7, 0], [27, 7, 1], [28, 7, 2], [30, 8, 0]],
  3: [[36, 8, 2], [38, 8, 3], [40, 9, 2], [42, 9, 3], [44, 9, 4], [46, 10, 3]],
  4: [[52, 10, 4], [54, 10, 5], [56, 10, 6], [58, 11, 5], [60, 11, 6], [62, 11, 7]],
  5: [[66, 12, 7], [68, 12, 8], [70, 12, 9], [72, 13, 8], [74, 13, 9], [76, 13, 10]]
};
const out = {};
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : [2, 3, 4, 5];
for (const s of only) {
  HX.LEVELS.filter(L => L.sector === s).forEach((L, i) => {
    const idx = HX.LEVELS.indexOf(L), [st, dp, inf] = stages[s][i];
    const B = buffsFor(st, dp, inf);
    HX.SECTORS[s].mul = 1;
    let lo = 1, hi = 3000;
    for (let k = 0; k < 11; k++) {
      const mid = Math.sqrt(lo * hi);
      L.diff = mid;
      if (wins(idx, B, [7919, 15838])) lo = mid; else hi = mid;
    }
    out[L.id] = +lo.toFixed(2);
    console.log(L.id, 'stage', st, dp, inf, 'diff', out[L.id]);
  });
}
fs.writeFileSync(path.join(__dirname, 'calibration-' + only.join('') + '.json'), JSON.stringify(out, null, 1));
