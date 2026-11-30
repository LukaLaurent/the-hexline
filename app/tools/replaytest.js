const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity });
for (const f of ['data.js', 'engine.js', 'ranked.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX, E = HX.Engine;
const boards = process.argv[2] ? process.argv[2].split(',') : ['l:1-1', 'l:3-4', 'l:5-6', HX.Ranked.current().daily, HX.Ranked.current().weekly];
const orig = { build: E.build, upgrade: E.upgrade, cast: E.cast, callNext: E.callNext };
for (const id of boards) {
  const ev = HX.Ranked.board(id), G = HX.Ranked.create(ev, false), log = [];
  E.build = (g, k, c, r) => { const t = orig.build(g, k, c, r); if (t) log.push([g.step, 'b', k, c, r]); return t; };
  E.upgrade = (g, t, br) => { const ok = orig.upgrade(g, t, br); if (ok) log.push([g.step, 'u', t.key, br || null]); return ok; };
  E.cast = (g, k, x, y) => { const ok = orig.cast(g, k, x, y); if (ok) log.push([g.step, 'c', k, x, y]); return ok; };
  E.callNext = g => { log.push([g.step, 'n']); return orig.callNext(g); };
  let acc = 0;
  while (!G.over && G.step < HX.RANKED.maxSteps) { E.update(G, 1 / 60); acc += 1 / 60; if (acc >= .5) { acc = 0; HX.Bot.step(G); } G.ev.length = 0; }
  if (!G.over) G.over = 'lose';
  Object.assign(E, orig);
  const client = HX.Ranked.result(G);
  const json = JSON.parse(JSON.stringify(log));
  const t0 = Date.now();
  const server = HX.Ranked.replay(id, json, false);
  const ms = Date.now() - t0;
  const same = JSON.stringify(client) === JSON.stringify(server);
  console.log(`${id.padEnd(14)} ${ev.level} mods ${Object.keys(ev.mods).join('+') || '-'}  client ${JSON.stringify(client)}  server ${same ? 'MATCH' : 'DIFF ' + JSON.stringify(server)}  ${log.length} actions  replay ${ms} ms`);
}
