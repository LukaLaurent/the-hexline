const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = vm.createContext({ console, Math, Date, JSON, Object, Array, Set, Map, Number, String, Infinity, Promise });
for (const f of ['data.js', 'engine.js', 'meta.js', 'ranked.js', 'player.js', 'server.js', 'bot.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
const HX = ctx.HX, E = HX.Engine, M = HX.Meta, S = HX.Server;
M.save = () => { };
const io = S.memoryIO(), uid = 'u1', V = HX.VERSION;
const call = (a, b = {}) => S.route(uid, a, Object.assign({ version: V }, b), io);
const ok = (label, cond, extra = '') => console.log((cond ? 'OK   ' : 'FAIL ') + label + (extra ? '  ' + extra : ''));

async function play(start) {
  const r = await call('start', start);
  if (r.error) return { error: r.error };
  const run = r.run;
  const tx = { tileInv: run.tileInv || [], fixed: run.fixed || [] };
  const G = run.kind === 'ranked' ? HX.Ranked.create(HX.Ranked.board(run.board), run.auto, run.B, tx) : E.create(HX.LEVELS.findIndex(L => L.id === run.level), Object.assign({ buffs: run.B, seed: run.seed, endless: run.endless, mods: run.mods, autoCall: run.auto, voidOn: run.voidOn, boost: run.boost || undefined }, tx));
  const log = [];
  if (start.tile && G.tileInv.length) { outer: for (let r = 2; r < 15; r++) for (let c = 0; c < 11; c++) if (!G.L.road.has(c + ',' + r)) { const a = [G.step, 'T', G.tileInv[0].id, c, r]; if (E.apply(G, a)) { log.push(a); break outer; } } }
  G.fixedSeen = Object.values(G.tiles).filter(x => x.fixed).length;
  const orig = { build: E.build, upgrade: E.upgrade, cast: E.cast, callNext: E.callNext };
  let inBot = false;
  E.build = (g, k, c, rr) => { const t = orig.build(g, k, c, rr); if (t && inBot) log.push([g.step, 'b', k, c, rr]); return t; };
  E.upgrade = (g, t, br) => { const k = orig.upgrade(g, t, br); if (k && inBot) log.push([g.step, 'u', t.key, br || null]); return k; };
  E.cast = (g, k, x, y) => { const q = orig.cast(g, k, x, y); if (q && inBot) log.push([g.step, 'c', k, x, y]); return q; };
  E.callNext = g => { if (inBot) log.push([g.step, 'n']); return orig.callNext(g); };
  let acc = 0, sent = 0, li = 0, last = null, chunks = 0;
  const flush = async (upTo, quit) => { const part = []; while (li < log.length && log[li][0] < upTo) part.push(log[li++]); last = await call('step', { id: run.id, upTo, log: part, quit }); chunks++; sent = upTo; if (last.error) throw new Error(last.error); };
  while (!G.over && G.step < 60 * 60 * 40 && (!run.endless || G.w < 25)) {
    E.update(G, 1 / 60); acc += 1 / 60;
    if (acc >= .5) { acc = 0; inBot = true; HX.Bot.step(G, { call: true }); inBot = false; }
    G.ev.length = 0;
    while (G.step - sent >= S.chunkFor(G)) await flush(sent + S.chunkFor(G));
  }
  Object.assign(E, orig);
  await flush(G.step, !G.over);
  return { G, res: last, chunks };
}

(async () => {
  let r = await call('load');
  ok('load creates a fresh save', r.save && r.save.credits === 0 && r.profile === null);
  r = await call('name', { name: 'Tester_1' });
  ok('name set', r.profile && r.profile.name === 'Tester_1');
  r = await call('start', { level: '1-1' });
  ok('1-1 locked before tutorial', r.error === 'locked');
  for (const id of ['T-1', 'T-2', 'T-3', 'T-4']) { const p = await play({ level: id }); ok(`tutorial ${id} run`, p.res && p.res.done, `win ${p.G.over} chunks ${p.chunks}`); }
  const p = await play({ level: '1-1' });
  const srv = p.res.result;
  ok('1-1 server result matches client', srv && srv.waves === (p.G.over === 'win' ? p.G.w : p.G.w - 1) && JSON.stringify(srv.loot) === JSON.stringify(p.G.loot), `waves ${srv && srv.waves} credits ${srv && srv.credits} chunks ${p.chunks}`);
  const save = p.res.save;
  ok('save got credits and stars', save.credits > 0, `credits ${save.credits} stars ${M.totalStars(save)}`);
  const node = HX.LAB_TREE.find(n => n.id === 'l-pulse-1');
  r = await call('buy', { tree: 'lab', id: 'l-pulse-1' });
  ok('buy lab node (server checks cost)', !r.error ? r.save.lab['l-pulse-1'] === 1 : r.error === 'buy', r.error || '');
  r = await call('buy', { tree: 'lab', id: 'l-pulse-13' });
  ok('cannot buy a locked deep node', r.error === 'buy');
  io.db.saves[uid].data.keys[0] = 2;
  r = await call('chest', { rar: 0 });
  ok('open chest', r.items && r.items.length > 0 && r.save.keys[0] === 1);
  io.db.saves[uid].data.keys[2] = 0;
  r = await call('chest', { rar: 2 });
  ok('cannot open a chest without key', r.error === 'chest');
  r = await call('equip', { title: 'hellborn' });
  ok('cannot equip a locked title', r.error === 'title');
  r = await call('equip', { title: 'defender' });
  ok('equip unlocked title', !r.error && r.save.title === 'defender', r.error || '');
  io.db.saves[uid].data.keys[0] = 7;
  r = await call('chest', { rar: 0, all: true });
  ok('open all keys at once', !r.error && r.n === 7 && r.save.keys[0] === 0 && r.items.length > 0, `items ${r.items && r.items.length}`);
  io.db.saves[uid].data.keys[3] = 1;
  r = await call('chest', { rar: 3 });
  ok('prism chest gives cores, tiles and void', !r.error && ['core', 'tile', 'void'].every(k => r.items.some(x => x.type === k)), r.error || r.items.map(x => x.type).join(','));
  const k0 = io.db.saves[uid].data.keys.slice();
  const daily = HX.Ranked.current().daily + ':h';
  const h = await play({ board: daily });
  ok('hellmode daily scored and ranked', h.res.done && h.res.ranked && h.res.rank === 1, `wave ${h.res.ranked && h.res.ranked.wave} key ${h.res.key}`);
  ok('daily event gives a golden key', io.db.saves[uid].data.keys[2] === k0[2] + 1, JSON.stringify(io.db.saves[uid].data.keys));
  const f = await play({ board: HX.Ranked.current().daily + ':f' });
  ok('full daily scored', f.res.done && f.res.ranked, `wave ${f.res.ranked && f.res.ranked.wave}`);
  const k1 = io.db.saves[uid].data.keys.slice();
  await play({ board: HX.Ranked.current().weekly + ':h' });
  const k2 = io.db.saves[uid].data.keys;
  ok('weekly event gives a prism key and 3 golden keys', k2[3] === k1[3] + 1 && k2[2] === k1[2] + 3, JSON.stringify(k2));
  r = await call('start', { level: '1-1' });
  const r2 = await call('start', { level: '1-1' });
  ok('abandoned run is closed on next start', !r2.error && Object.values(io.db.runs).filter(x => !x.done).length === 1);
  r = await call('step', { id: r2.run.id, upTo: 99999, log: [] });
  ok('oversized chunk refused', r.error === 'chunk');
  io.db.saves[uid].data.tiles = [{ id: 901, k: 'dmg', r: 2, ch: 2 }, { id: 902, k: 'gold', r: 3, ch: 9 }];
  io.db.saves[uid].data.credits = 9e6; io.db.saves[uid].data.void = 200;
  const tp = await play({ level: '1-1', tile: true });
  const tl = tp.res.save.tiles.find(x => x.id === 901);
  ok('tile placed and one charge used', tl && tl.ch === 1, JSON.stringify(tp.res.save.tiles.map(x => [x.id, x.ch])));
  r = await call('enchant', { id: 902, level: '1-1', c: 0, r: 0 });
  const roadCell = HX.Engine.layout(HX.LEVELS.find(L => L.id === '1-1')).road.has('0,0');
  ok('enchant on a free cell', roadCell ? r.error === 'enchant' : (!r.error && r.save.fixedTiles['1-1'].length === 1), r.error || '');
  if (!r.error) { const fp = await play({ level: '1-1' }); ok('enchanted tile appears in later runs', fp.G.fixedSeen === 1 && fp.res.done); }
  r = await call('enchant', { id: 999, level: '1-1', c: 1, r: 1 });
  ok('cannot enchant a tile you do not own', r.error === 'enchant');
  const lv = await play({ board: 'l:1-1:h' });
  ok('global ranking updated from level board', io.db.scores['u1|g:all'] && io.db.scores['u1|g:all'].wave >= lv.res.ranked.wave, `global ${io.db.scores['u1|g:all'] && io.db.scores['u1|g:all'].wave}`);
  const sv = io.db.saves[uid].data; sv.credits = 1e9; sv.void = 500; sv.fixedTiles['1-1'] = [{ c: 0, r: 1, k: 'dmg', rar: 0 }, { c: 0, r: 2, k: 'dmg', rar: 0 }, { c: 0, r: 3, k: 'dmg', rar: 0 }].filter(f => !HX.Engine.layout(HX.LEVELS.find(L => L.id === '1-1')).road.has(f.c + ',' + f.r));
  while (sv.fixedTiles['1-1'].length < 3) sv.fixedTiles['1-1'].push({ c: 10, r: 14 - sv.fixedTiles['1-1'].length, k: 'dmg', rar: 0 });
  sv.tiles = [{ id: 950, k: 'range', r: 0, ch: 2 }];
  const lay = HX.Engine.layout(HX.LEVELS.find(L => L.id === '1-1'));
  let free = null; for (let rr = 5; rr < 15 && !free; rr++) for (let cc = 1; cc < 10 && !free; cc++) if (!lay.road.has(cc + ',' + rr) && !sv.fixedTiles['1-1'].some(f => f.c === cc && f.r === rr)) free = [cc, rr];
  r = await call('enchant', { id: 950, level: '1-1', c: free[0], r: free[1] });
  ok('enchant refused when slots are full', r.error === 'enchant');
  const cr0 = io.db.saves[uid].data.credits;
  r = await call('slot', { level: '1-1' });
  ok('buy an extra slot', !r.error && r.save.tileSlots['1-1'] === 1 && cr0 - r.save.credits === HX.TILE_SLOT(0).cr, r.error || '');
  r = await call('enchant', { id: 950, level: '1-1', c: free[0], r: free[1] });
  ok('enchant works with the extra slot', !r.error && r.save.fixedTiles['1-1'].length === 4, r.error || '');
  r = await call('slot', { level: '1-1' });
  ok('second slot costs more', !r.error && HX.TILE_SLOT(1).cr > HX.TILE_SLOT(0).cr && r.save.tileSlots['1-1'] === 2);
  r = await call('slot', { level: 'T-1' });
  ok('no slots on tutorial levels', r.error === 'slot');
  const sr = await call('start', { level: '1-1' });
  io.db.runs[sr.run.id].opts.ver = '0.0.9';
  r = await call('step', { id: sr.run.id, upTo: 60, log: [] });
  ok('run from another version refused by this code', r.error === 'version');
  r = await S.route(uid, 'load', { version: '0.0.1' }, io);
  ok('old version refused', r.error === 'version');
})();
