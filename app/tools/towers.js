const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity });
for (const f of ['data.js', 'engine.js', 'meta.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX;

function buffsFor(stars, depth) {
  const s = HX.Meta.fresh();
  let left = stars;
  const order = HX.STAR_TREE.filter(n => !n.root).sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
  for (let pass = 0; pass < 9; pass++) for (const n of order) if (!s.star[n.id] && n.cost <= left && HX.Meta.nodeState(s, 'star', n) === 'open') { s.star[n.id] = true; left -= n.cost; }
  const cap = 260 * Math.pow(1.56, depth - 1) + 1;
  if (depth > 0) for (const n of HX.LAB_TREE) if (!n.root && !n.inf) { let l = 0; for (;;) { s.lab[n.id] = l; if (l >= (n.max || 1) || HX.Meta.nodeCost(s, n).credits > cap) break; l++; } if (!l) delete s.lab[n.id]; }
  return HX.Meta.buffs(s);
}
const mixes = {
  pulse: ['pulse'], burst: ['burst'], needle: ['needle'],
  'pulse+st': ['pulse', 'pulse', 'stasis'], 'burst+st': ['burst', 'burst', 'stasis'], 'needle+st': ['needle', 'needle', 'stasis'],
  'burst+pulse': ['burst', 'pulse'], 'needle+pulse': ['needle', 'pulse'], all: null
};
const cases = (args.cases || '1-1:3:1,1-3:6:2,1-5:12:4,2-2:24:6,3-3:40:9').split(',').map(x => x.split(':'));
const seeds = Number(args.seeds || 2);
const only = args.mix ? args.mix.split(',') : Object.keys(mixes);
console.log('case'.padEnd(12) + only.map(m => m.padStart(13)).join(''));
for (const [id, st, dp] of cases) {
  const idx = HX.LEVELS.findIndex(L => L.id === id), B = buffsFor(+st, +dp);
  let line = `${id} ${st}/${dp}`.padEnd(12);
  for (const m of only) {
    let w = 0, win = 0;
    for (let k = 1; k <= seeds; k++) {
      const G = HX.Engine.create(idx, { buffs: B, seed: k * 7919 });
      let acc = 0;
      while (!G.over && G.time < 4000) { HX.Engine.update(G, 1 / 30); acc += 1 / 30; if (acc >= .5) { acc = 0; HX.Bot.step(G, { mix: mixes[m] || undefined }); } G.ev.length = 0; }
      w += G.over === 'win' ? G.w : G.w - 1; if (G.over === 'win') win++;
    }
    line += `${(w / seeds).toFixed(0)}${win ? ' W' + win : '   '}`.padStart(13);
  }
  console.log(line);
}
