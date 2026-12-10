const fs = require('fs');
const DIR = process.argv[2] || require('path').join(__dirname, '..', 'src') + '/';
const scope = { HX: {} };
for (const f of ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'player.js', 'server.js', 'bot.js']) new Function('globalThis', fs.readFileSync(DIR + f, 'utf8'))(scope);
const HX = scope.HX, S = HX.Server, E = HX.Engine;
HX.Meta.save = () => { };
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const io = S.memoryIO();
  const u = 'u1';
  let r = await S.route(u, 'load', { version: HX.VERSION }, io);
  ok(!r.error, 'load');
  const sv = io.db.saves[u].data;
  sv.levels['T-1'] = { obj: [true, true, true], stars: 3, best: 8, endless: 0 };
  sv.levels['T-2'] = { obj: [true, true, true], stars: 3, best: 8, endless: 0 };
  for (const id of ['T-3', 'T-4']) sv.levels[id] = { obj: [true, true, true], stars: 3, best: 8, endless: 0, done: true };
  sv.seen = sv.seen || {}; sv.seen.onboard = true;

  const play = async (desync, mode) => {
    const st = await S.route(u, 'start', { version: HX.VERSION, level: '1-1' }, io);
    if (st.error) { console.log(st); return null; }
    const run = st.run, idx = HX.LEVELS.findIndex(L => L.id === '1-1');
    const G = E.create(idx, { buffs: run.B, seed: run.seed, autoCall: run.auto, tileInv: run.tileInv, fixed: run.fixed, tileCap: run.tileCap, mods: run.mods, boost: run.boost || undefined, voidOn: run.voidOn });
    G.log = [];
    const o = { build: E.build, upgrade: E.upgrade, cast: E.cast, callNext: E.callNext };
    E.build = (g, k, c, r) => { const t = o.build(g, k, c, r); if (t) G.log.push([g.step, 'b', k, c, r]); return t; };
    E.upgrade = (g, t, br) => { const x = o.upgrade(g, t, br); if (x) G.log.push([g.step, 'u', t.key, br || null]); return x; };
    E.cast = (g, k, x, y) => { const z = o.cast(g, k, x, y); if (z) G.log.push([g.step, 'c', k, x, y]); return z; };
    E.callNext = g => { G.log.push([g.step, 'n']); return o.callNext(g); };
    let acc = 0;
    while (!G.over && G.step < 200000) {
      if (++acc % 30 === 0) HX.Bot.step(G, { call: true });
      E.update(G, 1 / 60); G.ev.length = 0;
    }
    Object.assign(E, o);
    let log = JSON.parse(JSON.stringify(G.log));
    const end = desync ? G.step - 2500 : G.step;
    let sent = 0, res;
    while (sent < end - 3600) { const part = log.filter(a => a[0] >= sent && a[0] < sent + 3600); res = await S.route(u, 'step', { version: HX.VERSION, id: run.id, upTo: sent + 3600, log: part }, io); if (res.error) return { res, G }; if (res.step < sent + 3600 && !res.done) continue; sent += 3600; if (res.done) break; }
    const part = log.filter(a => a[0] >= sent && a[0] < end);
    if (mode === 'close') { res = await S.route(u, 'close', { version: HX.VERSION, id: run.id }, io); return { res, G }; }
    if (mode === 'busy') {
      const real = io.saveSave; let once = true;
      io.saveSave = async (...a) => { if (once && a[2] !== null) { once = false; return false; } return real(...a); };
      res = await S.route(u, 'step', { version: HX.VERSION, id: run.id, upTo: end, log: part, fin: true }, io);
      ok(res.error === 'busy', 'busy returns busy');
      const runRow = io.db.runs[run.id];
      ok(runRow && !runRow.done, 'run not marked done after busy');
      io.saveSave = real;
    }
    for (let k = 0; k < 20; k++) { res = await S.route(u, 'step', { version: HX.VERSION, id: run.id, upTo: end, log: part, fin: true }, io); if (res.error || res.done) break; }
    return { res, G };
  };

  let c0 = io.db.saves[u].data.credits;
  let { res, G } = await play(false);
  ok(res.done && !res.result.fixed, 'normal run done, not fixed  waves ' + (res.result && res.result.waves) + ' client ' + G.w + ' ' + G.over);
  ok(io.db.saves[u].data.credits > c0, 'credits added ' + (io.db.saves[u].data.credits - c0));

  c0 = io.db.saves[u].data.credits;
  ({ res, G } = await play(true));
  ok(res.done && res.result && res.result.fixed, 'desync run settled by server  waves ' + (res.result && res.result.waves) + ' client ' + G.w);
  ok(io.db.saves[u].data.credits > c0, 'desync credits added ' + (io.db.saves[u].data.credits - c0));
  const msgs = (io.db.messages || []).filter(m => m.meta && m.meta.t === 'save');
  ok(msgs.length === 1, 'one save message ' + JSON.stringify(msgs.map(m => m.meta)));

  c0 = io.db.saves[u].data.credits;
  ({ res, G } = await play(false, 'busy'));
  ok(res.done, 'busy retry finishes');
  ok(io.db.saves[u].data.credits > c0, 'busy retry credits added ' + (io.db.saves[u].data.credits - c0));

  c0 = io.db.saves[u].data.credits;
  ({ res, G } = await play(false, 'close'));
  ok(res.done && res.result && res.result.fixed, 'close action gives result waves ' + (res.result && res.result.waves));
  ok(io.db.saves[u].data.credits > c0, 'close credits added ' + (io.db.saves[u].data.credits - c0));

  const d = io.db.saves[u].data;
  const deep = HX.LAB_TREE.filter(n => n.dp >= 10 && !n.root).slice(0, 3);
  for (const n of deep) d.lab[n.id] = 2;
  const credBefore = d.credits, minBefore = d.mineral.slice();
  r = await S.route(u, 'load', { version: HX.VERSION }, io);
  const d2 = io.db.saves[u].data;
  ok(deep.every(n => !d2.lab[n.id]), 'gated nodes removed');
  ok(d2.credits > credBefore, 'refund credits ' + (d2.credits - credBefore) + ' minerals ' + d2.mineral.map((q, i) => q - minBefore[i]));
  ok(!d2.refund, 'refund flag not stored');
  ok(r.inbox.some(m => m.meta && m.meta.t === 'refund'), 'refund message in load inbox ' + JSON.stringify((r.inbox.find(m => m.meta && m.meta.t === 'refund') || {}).meta));
  r = await S.route(u, 'load', { version: HX.VERSION }, io);
  ok((io.db.messages || []).filter(m => m.meta && m.meta.t === 'refund').length === 1, 'refund only once');
  const n0 = deep[0];
  ok(HX.Meta.nodeState(d2, 'lab', n0) !== 'open' || HX.Meta.gate(d2, n0), 'gated node shows gate ' + JSON.stringify(HX.Meta.gate(d2, n0)));
  console.log(fails ? fails + ' FAIL' : 'ALL PASS');
})();
