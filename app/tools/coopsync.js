const fs = require('fs'), path = require('path');
const APP = 'D:/Share/Projects/TD-Fantasy/app';
const FILES = ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'player.js', 'server.js', 'bot.js'];
const build = () => { const scope = { HX: {} }; for (const f of FILES) new Function('globalThis', fs.readFileSync(path.join(APP, 'src', f), 'utf8'))(scope); scope.HX.Meta.save = () => { }; return scope.HX; };
const HX = build(), E = HX.Engine;
const io = HX.Server.memoryIO();
const mk = (id, name, full) => { const s = HX.Server.fresh(); s.grants = ['exp']; for (const L of HX.LEVELS) if (L.tutorial) s.levels[L.id] = { obj: [false, false, false], stars: 0, best: 10, endless: 0, done: true }; if (full) HX.LEVELS.filter(L => L.sector === 1).forEach(L => { s.levels[L.id] = { obj: [true, true, true], stars: 3, best: 30, endless: 0 }; }); io.db.saves[id] = { data: s, rev: 1 }; io.db.profiles[id] = { name }; };
mk('A', 'Alpha', true); mk('B', 'Bravo', false);
const socks = new Set();
const coop = require('D:/Share/Projects/GamesServer/app/hexcoop.js')({ engine: () => HX, io, admin: 'none', sockets: () => socks, fast: +(process.argv[2] || 25) });
const level = process.argv[3] || '1-1', quitAt = +(process.argv[4] || 0);
function client(uid) {
  const c = { uid, msgs: [], G: null, log: [], li: 0, allow: 0, me: 0, end: null, ws: null, n: 0 };
  c.ws = { uid, readyState: 1, send: s => { const m = JSON.parse(s); c.on(m); } };
  socks.add(c.ws);
  c.send = m => coop.handle(c.ws, Object.assign({ t: 'co' }, m));
  c.on = m => {
    c.msgs.push(m.op);
    if (m.op === 'inv') c.inv = m;
    if (m.op === 'err') console.log(uid, 'err', m.e);
    if (m.op === 'start') { c.run = m.run; c.me = m.me; c.log = m.log.slice(); c.li = 0; c.allow = m.s; c.G = m.snap ? E.restore(m.snap) : HX.Server.coopGame(m.run); c.snap = !!m.snap; c.sig = null; E.persp(c.G, c.me); }
    if (m.op === 'sync') { c.syncs = (c.syncs || 0) + 1; c.G = E.restore(m.snap); c.log = m.log.slice(); c.li = 0; c.allow = m.s; c.sig = null; E.persp(c.G, c.me); }
    if (m.op === 'tick') { c.log.push(...m.a); c.allow = m.s; }
    if (m.op === 'end') c.end = m;
  };
  c.step = (max = 1e9) => {
    const G = c.G; if (!G) return;
    E.persp(G, 0);
    let n = 0; while (G.step < c.allow && !G.over && n++ < max) { while (c.li < c.log.length && c.log[c.li][0] === G.step) E.apply(G, c.log[c.li++]); E.update(G, 1 / 60); G.ev.length = 0; if (G.step % 300 === 0) c.sig = [G.step, E.sig(G)]; }
    E.persp(G, c.me);
    c.send({ op: 'ack', s: G.step, h: c.sig });
  };
  c.think = rnd => {
    const G = c.G; if (!G || G.over) return;
    if (!G.running) { c.send({ op: 'act', a: ['n'] }); return; }
    const mine = Object.values(G.towers).filter(t => E.mine(G, t)), theirs = Object.values(G.towers).filter(t => !E.mine(G, t));
    const r = rnd();
    if (r < .45) { const k = ['pulse', 'burst', 'needle', 'stasis', 'vault'][Math.floor(rnd() * 5)]; for (let i = 0; i < 40; i++) { const x = Math.floor(rnd() * E.cols(G.def)), y = Math.floor(rnd() * E.rows(G.def)); if (E.canPlace(G, k, x, y)) { c.send({ op: 'act', a: ['b', k, x, y] }); break; } } }
    else if (r < .75 && mine.length) { const t = mine[Math.floor(rnd() * mine.length)]; c.send({ op: 'act', a: ['u', t.key, t.tier >= 3 ? Object.keys(HX.TOWERS[t.kind].br)[0] || null : null] }); }
    else if (r < .8 && theirs.length) c.send({ op: 'act', a: ['u', theirs[0].key, null] });
    else if (r < .83 && mine.length) c.send({ op: 'act', a: ['s', mine[0].key] });
    else if (r < .9 && G.enemies.length) c.send({ op: 'act', a: ['c', 'barrage', G.enemies[0].x, G.enemies[0].y] });
    else if (r < .95) { c.send({ op: 'act', a: ['b', 'constructor', 1, 1] }); c.send({ op: 'act', a: ['c', 'toString', 1, 1] }); if (mine.length) c.send({ op: 'act', a: ['u', mine[0].key, 'constructor'] }); c.send({ op: 'act', a: ['n'] }); }
    else c.send({ op: 'act', a: ['t', mine.length ? mine[0].key : 'x', 'strong'] });
  };
  return c;
}
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
(async () => {
  const A = client('A'), B = client('B');
  await A.send({ op: 'inv', v: HX.VERSION, level, to: 'Bravo' });
  await B.send({ op: 'join', r: B.inv.r, v: HX.VERSION });
  await A.send({ op: 'speed', v: 3 });
  let k = 0, gap = 0, free = 0;
  const t0 = Date.now(), room = [...coop.rooms.values()][0];
  while ((!A.end || !B.end) && Date.now() - t0 < 90000) {
    await new Promise(r => setTimeout(r, 30));
    A.step(); B.step(process.argv[5] ? +process.argv[5] : 20);
    if (A.end) break;
    gap = Math.max(gap, A.G.step - B.G.step);
    free = Math.max(free, room.allow - B.G.step);
    if (++k % 3 === 0) { A.think(rnd); B.think(rnd); }
    if (k === 150) { B.G.coins += 5000; B.G.rs = 7; }
    if (k === 250) { coop.closed(B.ws); socks.delete(B.ws); B.ws = { uid: 'B', readyState: 1, send: s => B.on(JSON.parse(s)) }; socks.add(B.ws); }
    if (k === 270) { await B.send({ op: 'hello', sn: 1 }); }
  }
  for (let i = 0; i < 400 && B.G.step < A.G.step; i++) B.step(process.argv[5] ? +process.argv[5] : 20);
  const sig = G => { E.persp(G, 0); return E.sig(G); };
  console.log('waves', A.G.w, 'steps', A.G.step, B.G.step, 'largest gap', free, 'resyncs', B.syncs || 0, A.syncs || 0, 'rejoined by snapshot', B.snap);
  console.log(sig(A.G) === sig(B.G) && B.syncs ? 'SYNC OK' : 'SYNC FAILED ' + sig(A.G) + ' / ' + sig(B.G));
  process.exit(0);
})();
