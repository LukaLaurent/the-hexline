const fs = require('fs'), path = require('path');
const APP = 'D:/Share/Projects/TD-Fantasy/app';
const FILES = ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'player.js', 'server.js', 'bot.js'];
const build = () => { const scope = { HX: {} }; for (const f of FILES) new Function('globalThis', fs.readFileSync(path.join(APP, 'src', f), 'utf8'))(scope); scope.HX.Meta.save = () => { }; return scope.HX; };
const HX = build(), E = HX.Engine;
const io = HX.Server.memoryIO();
const mk = (id, name, full) => { const s = HX.Server.fresh(); s.grants = ['exp']; for (const L of HX.LEVELS) if (L.tutorial) s.levels[L.id] = { obj: [false, false, false], stars: 0, best: 10, endless: 0, done: true }; if (full) HX.LEVELS.filter(L => L.sector === 1).forEach(L => { s.levels[L.id] = { obj: [true, true, true], stars: 3, best: 30, endless: 0 }; }); io.db.saves[id] = { data: s, rev: 1 }; io.db.profiles[id] = { name }; };
mk('A', 'Alpha', true); mk('B', 'Bravo', false);
const socks = new Set();
const FILE = require('path').join(__dirname, 'coop-rooms.json');
const mkCoop = () => require('D:/Share/Projects/GamesServer/app/hexcoop.js')({ engine: () => HX, io, admin: 'none', sockets: () => socks, fast: +(process.argv[2] || 25), file: FILE, oldEngine: async () => HX });
let coop = mkCoop();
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
    if (m.op === 'start') { c.run = m.run; c.me = m.me; c.log = m.log.slice(); c.li = 0; c.allow = m.s; c.G = HX.Server.coopGame(m.run); E.persp(c.G, c.me); }
    if (m.op === 'tick') { c.log.push(...m.a); c.allow = m.s; }
    if (m.op === 'end') c.end = m;
  };
  c.step = () => {
    const G = c.G; if (!G) return;
    E.persp(G, 0);
    while (G.step < c.allow && !G.over) { while (c.li < c.log.length && c.log[c.li][0] === G.step) E.apply(G, c.log[c.li++]); E.update(G, 1 / 60); G.ev.length = 0; }
    E.persp(G, c.me);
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
    else if (r < .95) c.send({ op: 'act', a: ['n'] });
    else c.send({ op: 'act', a: ['t', mine.length ? mine[0].key : 'x', 'strong'] });
  };
  return c;
}
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
(async () => {
  const A = client('A'), B = client('B');
  await A.send({ op: 'inv', v: HX.VERSION, level, to: 'Bravo' });
  if (!B.inv) { console.log('no invite', A.msgs, B.msgs); process.exit(1); }
  await B.send({ op: 'join', r: B.inv.r, v: HX.VERSION });
  await A.send({ op: 'speed', v: 3 });
  console.log('started', A.run && A.run.share, 'me', A.me, B.me);
  const t0 = Date.now();
  let k = 0;
  while (!A.end || !B.end) {
    await new Promise(r => setTimeout(r, 30));
    A.step(); B.step();
    if (++k % 3 === 0) { A.think(rnd); B.think(rnd); }
    if (k === 40) console.log("k150", A.G && A.G.step);
    if (k === 40) { const n = coop.dump(); coop.rooms.clear(); coop = mkCoop(); const p = coop.restore(); const ha = A.send({ op: 'hello', r: A.end ? null : A.inv2 || 'x' }); await p; console.log('dumped', n, 'restored rooms', coop.rooms.size); await ha; await B.send({ op: 'hello', r: 'x' }); await new Promise(r => setTimeout(r, 300)); console.log('after restore A step', A.G.step, 'allow', A.allow); }
    if (k === 200) { await A.send({ op: 'pause', on: true }); }
    if (k === 230) { await B.send({ op: 'pause', on: false }); }
    if (k === 300) { coop.closed(B.ws); socks.delete(B.ws); B.ws = { uid: 'B', readyState: 1, send: s => B.on(JSON.parse(s)) }; socks.add(B.ws); }
    if (k === 330) { await B.send({ op: 'hello' }); }
    if (quitAt && k === quitAt) await B.send({ op: 'leave' });
    if (Date.now() - t0 > 600000) { console.log('timeout'); break; }
  }
  A.step(); B.step();
  const room = A.end, sig = G => JSON.stringify({ s: G.step, w: G.w, l: G.lives, k: G.kills, c: [Math.round(G.pl ? G.coins2 : G.coins), Math.round(G.pl ? G.coins : G.coins2)], t: Object.values(G.towers).map(t => [t.key, t.kind, t.tier, t.br, t.o, t.lvl, t.kills]), loot: G.loot });
  console.log('end', A.end.over, 'quit', A.end.quit, 'step', A.end.s, 'A got', A.end.res && A.end.res.credits, 'B got', B.end.res && B.end.res.credits, 'shares', A.end.res && A.end.res.share, B.end.res && B.end.res.share);
  const sa = sig(A.G), sb = sig(B.G);
  console.log('A G.step', A.G.step, 'B G.step', B.G.step, 'log', A.log.length, B.log.length, 'towers', Object.keys(A.G.towers).length, 'owners', Object.values(A.G.towers).map(t => t.o).join(''));
  console.log(sa === sb ? 'CLIENTS MATCH' : 'CLIENTS DIFFER');
  const R = HX.Server.coopGame(A.run); let li = 0; const L = A.log;
  while (!R.over && R.step < A.end.s) { while (li < L.length && L[li][0] === R.step) E.apply(R, L[li++]); E.update(R, 1 / 60); R.ev.length = 0; }
  if (A.end.quit && !R.over) R.over = 'lose';
  console.log(sig(R) === sa ? 'REPLAY MATCH' : 'REPLAY DIFFERS', 'saves', io.db.saves.A.data.credits, io.db.saves.B.data.credits, 'coop runs', io.db.saves.A.data.stats.coop, io.db.saves.B.data.stats.coop);
  console.log('msgs B', [...new Set(B.msgs)].join(','));
  process.exit(0);
})();
