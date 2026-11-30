const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity });
for (const f of ['data.js', 'engine.js', 'meta.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX;

function buffsFor(stars, lab) {
  const s = HX.Meta.fresh();
  let left = stars === 'full' ? 999 : Number(stars);
  const order = HX.STAR_TREE.filter(n => !n.root).sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
  for (let pass = 0; pass < 9; pass++) for (const n of order) if (!s.star[n.id] && n.cost <= left && HX.Meta.nodeState(s, 'star', n) === 'open') { s.star[n.id] = true; left -= n.cost; }
  const [depth, infL] = String(lab || '0').split('+').map(Number);
  const cap = 260 * Math.pow(1.48, depth - 1) + 1;
  if (depth > 0) for (const n of HX.LAB_TREE) if (!n.root && !n.inf) { let l = 0; for (;;) { s.lab[n.id] = l; if (l >= (n.max || 1) || HX.Meta.nodeCost(s, n).credits > cap) break; l++; } if (!l) delete s.lab[n.id]; }
  if (infL) for (const n of HX.LAB_TREE) if (n.inf && n.special !== 'speedMax') s.lab[n.id] = infL;
  return HX.Meta.buffs(s);
}

function run(idx, buffs, seed, opt = {}) {
  const G = HX.Engine.create(idx, { buffs, seed, endless: !!opt.endless, mods: opt.mods || {} });
  const dt = 1 / 30;
  let acc = 0;
  while (!G.over && G.time < 4000 && (!opt.endless || G.w < (opt.cap || 200))) {
    HX.Engine.update(G, dt);
    acc += dt;
    if (acc >= .5) { acc = 0; HX.Bot.step(G, { call: !!opt.call, vault: !!opt.vault }); }
    G.ev.length = 0;
  }
  return { over: G.over || 'cap', w: G.w, lives: Math.round(G.lives), lost: G.maxLives - Math.round(G.lives), obj: HX.Engine.objectives(G).map(Number).join(''), towers: Object.keys(G.towers).length, credits: Math.round(G.vaultCredits), loot: G.loot };
}

const ids = args.level ? String(args.level).split(',') : HX.LEVELS.filter(L => !L.tutorial).map(L => L.id);
const seeds = Number(args.seeds || 3);
const B = buffsFor(args.stars || 0, args.lab || 0);
console.log(`stars ${args.stars || 0}  lab ${args.lab || 0}`);
for (const id of ids) {
  const i = HX.LEVELS.findIndex(L => L.id === id);
  const rs = [];
  for (let s = 1; s <= seeds; s++) rs.push(run(i, B, s * 7919, { endless: args.endless === '1', call: args.call === '1', vault: args.vault === '1', mods: args.threat ? { threat: Number(args.threat) } : {} }));
  const line = `${id.padEnd(4)} win ${rs.filter(r => r.over === 'win').length}/${seeds}  waves ${rs.map(r => r.w).join(',')}  lost ${rs.map(r => r.lost).join(',')}  obj ${rs.map(r => r.obj).join(' ')}  towers ${rs[0].towers}`;
  console.log(args.v ? line + '  ' + JSON.stringify(rs[0].loot.mineral) + ' ingot ' + JSON.stringify(rs[0].loot.ingot) : line);
}
