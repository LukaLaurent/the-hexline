const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity });
for (const f of ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX, E = HX.Engine, M = HX.Meta;
M.save = () => { };
const CH = Number(process.argv[2] || 1800);
const cases = [['1-1', 0, false, 0], ['2-3', 12, false, 0], ['3-4', 30, true, 20], ['5-2', 60, true, 80]];
const orig = { build: E.build, upgrade: E.upgrade, cast: E.cast, callNext: E.callNext, sell: E.sell };
for (const [lvl, depth, endless, threat] of cases) {
  const s = M.fresh();
  const cap = 260 * Math.pow(1.56, depth - 1);
  for (const n of HX.STAR_TREE) if (!n.root && depth > 20) s.star[n.id] = true;
  if (depth) for (const n of HX.LAB_TREE) if (!n.root && !n.inf && n.cost.credits <= cap) s.lab[n.id] = n.max || 1;
  const B = M.buffs(s), idx = HX.LEVELS.findIndex(L => L.id === lvl), opt = { buffs: B, seed: 4242, endless, mods: { threat }, autoCall: true };
  const G = E.create(idx, opt), log = [];
  E.build = (g, k, c, r) => { const t = orig.build(g, k, c, r); if (t) log.push([g.step, 'b', k, c, r]); return t; };
  E.upgrade = (g, t, br) => { const ok = orig.upgrade(g, t, br); if (ok) log.push([g.step, 'u', t.key, br || null]); return ok; };
  E.cast = (g, k, x, y) => { const ok = orig.cast(g, k, x, y); if (ok) log.push([g.step, 'c', k, x, y]); return ok; };
  let inBot = false;
  E.callNext = g => { if (inBot) log.push([g.step, 'n']); return orig.callNext(g); };
  let acc = 0, sold = false;
  while (!G.over && G.step < 60 * 60 * 30 && (!endless || G.w < 60)) {
    E.update(G, 1 / 60); acc += 1 / 60;
    if (acc >= .5) { acc = 0; inBot = true; HX.Bot.step(G, { call: true }); inBot = false; }
    if (!sold && G.w === 6) { const t = Object.values(G.towers)[0]; if (t) { log.push([G.step, 's', t.key]); orig.sell(G, t); sold = true; } }
    G.ev.length = 0;
  }
  const end = G.step;
  Object.assign(E, orig);
  const t0 = Date.now();
  let snap = null, i = 0, maxMs = 0, chunks = 0;
  for (let from = 0; from < end; from += CH) {
    const c0 = Date.now();
    const H = snap ? E.restore(snap) : E.create(idx, JSON.parse(JSON.stringify({ ...opt, buffs: B })));
    if (!snap) H.rnd = H.rnd;
    const upTo = Math.min(end, from + CH);
    while (!H.over && H.step < upTo) { while (i < log.length && log[i][0] === H.step) E.apply(H, log[i++]); E.update(H, 1 / 60); H.ev.length = 0; }
    snap = E.snapshot(H);
    chunks++;
    maxMs = Math.max(maxMs, Date.now() - c0);
    if (H.over) break;
  }
  const F = E.restore(snap);
  const pick = g => JSON.stringify({ w: g.w, lives: g.lives, kills: g.kills, coins: Math.round(g.coins * 1000), loot: g.loot, usage: g.usage, rc: Math.round(g.runCredits * 1000), vc: Math.round(g.vaultCredits * 1000), over: g.over, step: g.step });
  const a = pick(G), b = pick(F);
  console.log(`${lvl} depth ${depth} ${endless ? 'endless t' + threat : 'normal'}  wave ${G.w}  steps ${end}  ${chunks} chunks  ${a === b ? 'MATCH' : 'DIFF\n  ' + a + '\n  ' + b}  total ${Date.now() - t0} ms  worst chunk ${maxMs} ms  snapshot ${(snap.length / 1024).toFixed(0)} KB`);
}
