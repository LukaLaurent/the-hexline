const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity, localStorage: undefined });
for (const f of ['data.js', 'engine.js', 'meta.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX, M = HX.Meta, E = HX.Engine;
M.save = () => { };

const SPEED = Number(args.speed || 3), OVER = Number(args.over || 20), MAXH = Number(args.hours || 200), MAXRUNS = Number(args.runs || 20000);
const s = M.fresh();
s.seen.onboard = true;
let hours = 0, runs = 0, seed = 1;
const log = [];
const out = (...a) => { const l = a.join(' '); log.push(l); console.log(l); };

function play(idx, opt = {}) {
  const G = E.create(idx, { buffs: M.buffs(s), seed: seed++ * 7919, endless: !!opt.endless, mods: opt.mods || {}, voidOn: M.voidOpen(s), boost: M.boostFor(s, HX.LEVELS[idx]) || undefined });
  let acc = 0;
  while (!G.over && G.time < 6000 && (!opt.endless || G.w < (opt.cap || 120))) { E.update(G, 1 / 30); acc += 1 / 30; if (acc >= .5) { acc = 0; HX.Bot.step(G, { call: true }); } G.ev.length = 0; }
  if (!G.over) G.over = 'lose';
  const r = M.finish(s, G);
  runs++;
  hours += (G.time / SPEED + OVER) / 3600;
  for (let k = 0; k < 3; k++) while (s.keys[k]) M.openChest(s, k);
  for (const k in s.dust) { const ex = s.dust[k][0] - 800; if (ex >= 20) M.craft(s, 'dust', k, 0, Math.floor(ex / 20)); }
  for (let i = 0; i < 5; i++) if (s.mineral[i] < 40) { const rich = s.mineral.indexOf(Math.max(...s.mineral)); if (rich !== i && s.mineral[rich] > 150) M.craft(s, 'mineral', null, rich, Math.floor((s.mineral[rich] - 150) / 5 / 2), i); }
  for (const g of ['credits', 'loot']) while (s.gems[g]) { s.gems[g]--; if (g === 'credits') s.credits += r.credits; else M.addLoot(s, r.loot); }
  return r;
}

const parent = Object.fromEntries(HX.LAB_TREE.map(n => [n.id, n.parent]));
function shop() {
  let bought = 0;
  for (let pass = 0; pass < 40; pass++) {
    const st = HX.STAR_TREE.filter(n => !n.root && M.nodeState(s, 'star', n) === 'open' && M.freeStars(s) >= n.cost).sort((a, b) => a.cost - b.cost)[0];
    if (st) { M.buy(s, 'star', st); bought++; continue; }
    break;
  }
  for (let pass = 0; pass < 400; pass++) {
    let best = null, bc = Infinity;
    for (const n of HX.LAB_TREE) {
      if (n.root) continue;
      const stt = M.nodeState(s, 'lab', n);
      if (!stt.includes('open') || M.missing(s, 'lab', n).length) continue;
      const c = M.nodeCost(s, n).credits;
      if (c < bc) { bc = c; best = n; }
    }
    if (!best) break;
    M.buy(s, 'lab', best); bought++;
  }
  return bought;
}
function labStats() {
  let nodes = 0, levels = 0, maxed = 0, total = 0;
  for (const n of HX.LAB_TREE) { if (n.root) continue; total++; const l = M.lvl(s, n); if (l) { nodes++; levels += l; } if (!n.inf && l >= (n.max || 1)) maxed++; }
  return { nodes, levels, maxed, total, nonInf: HX.LAB_TREE.filter(n => !n.root && !n.inf).length };
}
const fmt = h => h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h';
function status(tag) {
  const L = labStats();
  out(`${fmt(hours).padStart(8)}  run ${String(runs).padStart(5)}  ${tag.padEnd(26)} stars ${M.totalStars(s)}/90  credits ${Math.round(s.credits)}  lab ${L.nodes}/${L.total} nodes, ${L.maxed}/${L.nonInf} maxed, ${L.levels} lv  usage ${['pulse', 'burst', 'stasis', 'needle'].map(k => s.usage[k] || 0).join('/')}`);
}

for (let i = 0; i < 4; i++) { const L = HX.LEVELS[i]; let ok = false; while (!ok) ok = play(i).win; shop(); }
status('tutorial done');
const order = HX.LEVELS.map((L, i) => i).filter(i => !HX.LEVELS[i].tutorial);
let lastSector = 1, tries = {}, firstClear = {};
while (hours < MAXH && runs < MAXRUNS) {
  const idx = order.find(i => M.unlocked(s, i) && M.rec(s, HX.LEVELS[i].id).stars < 3);
  if (idx === undefined) break;
  const L = HX.LEVELS[idx];
  const r = play(idx);
  tries[L.id] = (tries[L.id] || 0) + 1;
  if (r.win && !firstClear[L.id]) { firstClear[L.id] = hours; }
  shop();
  if (M.rec(s, L.id).stars === 3) status(`${L.id} 3 stars (${tries[L.id]} runs)`);
  if (L.sector !== lastSector) lastSector = L.sector;
  if (runs % 200 === 0) status('...');
}
status('CAMPAIGN END');
const campaign = hours;
const farmIdx = HX.LEVELS.length - 1;
let lastReport = hours;
while (hours < MAXH && runs < MAXRUNS) {
  const thr = Math.min(HX.THREAT.max + Math.round(M.buffs(s).threatCap), Math.max(0, Math.round((hours - campaign) * 2)));
  const r = play(farmIdx, { endless: true, mods: { threat: thr }, cap: 120 });
  shop();
  if (hours - lastReport > 10) { lastReport = hours; status(`endless farm, wave ${r.waves}, threat ${thr}`); }
  const L = labStats();
  if (L.maxed >= L.nonInf) { status('ALL LAB NODES MAXED'); break; }
}
status('STOP');
const why = {};
for (const n of HX.LAB_TREE) { if (n.root) continue; const st = M.nodeState(s, 'lab', n); if (st === 'gated') { why['gate ' + n.req[0]] = (why['gate ' + n.req[0]] || 0) + 1; continue; } if (!st.includes('open')) continue; for (const m of M.missing(s, 'lab', n)) { const k = m.join(' '); why[k] = (why[k] || 0) + 1; } }
out('BLOCKERS ' + JSON.stringify(Object.entries(why).sort((a, b) => b[1] - a[1])));
out('HAVE dust ' + JSON.stringify(s.dust) + ' ingot ' + s.ingot + ' mineral ' + s.mineral + ' relics ' + JSON.stringify(s.relics));
fs.writeFileSync(path.join(__dirname, 'progress.log'), log.join('\n'));
