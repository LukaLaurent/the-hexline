var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const M = {};
  const KEY = 'hexline.prefs';
  M.PREFS = ['lang', 'sound', 'music', 'opt', 'seen', 'mods', 'speed', 'news'];
  const mem = {};
  const store = {
    get: k => { try { return globalThis.localStorage ? localStorage.getItem(k) : mem[k] || null; } catch (e) { return mem[k] || null; } },
    set: (k, v) => { try { if (globalThis.localStorage) localStorage.setItem(k, v); else mem[k] = v; } catch (e) { mem[k] = v; } }
  };
  const RK = ['c', 'r', 'v'];

  M.OPT = { glow: true, pops: true, effects: 'full', res: 1, fps: 60, hp: 'hurt', motion: true, autoCall: false, keepSpeed: true, bg: true };
  M.fresh = () => ({ v: 5, lang: null, sound: true, music: true, opt: Object.assign({}, M.OPT), levels: {}, credits: 0, dust: {}, ingot: [0, 0, 0], mineral: [0, 0, 0, 0, 0], void: 0, relics: {}, star: {}, lab: {}, stats: { kills: 0, runs: 0, wins: 0, chests: 0, hell: 0, events: {} }, seen: {}, mods: {}, speed: 1, usage: {}, keys: [0, 0, 0], gems: { credits: 0, loot: 0 }, news: '', cores: {}, coreLvl: {}, badges: {}, daily: null, ach: {}, title: '', frame: '', evDone: {}, tiles: [], fixedTiles: {}, tileSeq: 0 });
  M.prefs = function () {
    let p = null;
    try { p = JSON.parse(store.get(KEY)); } catch (e) { p = null; }
    if (!p) { try { const old = JSON.parse(store.get('hexline.save')); if (old) p = { lang: old.lang, sound: old.sound, opt: old.opt, seen: {}, speed: old.speed }; } catch (e) { } }
    return p || {};
  };
  M.reviewOk = s => !s.reviewed && ((s.stats.time || 0) >= HX.REVIEW.hours * 3600 || (s.stats.runs || 0) >= HX.REVIEW.runs);
  M.reviewReward = s => ({ credits: Math.round(HX.REVIEW.credits * HX.SECTORS[M.topSector(s)].reward / 100) * 100, key: HX.REVIEW.key, gem: HX.REVIEW.gem });
  M.refundLab = function (s, n, from, to) {
    const lab = s.lab[n.id];
    for (let L = from; L < to; L++) {
      s.lab[n.id] = L;
      const c = M.nodeCost(s, n);
      s.credits += c.credits || 0;
      for (const [k, r, q] of c.dust || []) { s.dust[k] = s.dust[k] || [0, 0, 0]; s.dust[k][RK.indexOf(r)] += q; }
      for (const [k, q] of c.ingot || []) s.ingot[HX.INGOT_KEYS.indexOf(k)] += q;
      for (const [k, q] of c.mineral || []) s.mineral[HX.MINERAL_KEYS.indexOf(k)] += q;
      for (const [b, q] of c.relic || []) s.relics[b] = (s.relics[b] || 0) + q;
      s.void += c.void || 0;
    }
    if (from > 0) s.lab[n.id] = from; else delete s.lab[n.id];
    if (lab === undefined && from === 0) delete s.lab[n.id];
  };
  M.fix = function (s) {
    if (!s.fx2) {
      s.fx2 = true;
      const back = (r, en) => { s.credits += (HX.TILE_RAR[r] || HX.TILE_RAR[0]).sell; if (en && HX.TILE_ENCHANT[r]) { s.credits += HX.TILE_ENCHANT[r].cr; s.void = (s.void || 0) + HX.TILE_ENCHANT[r].v; } };
      if (Array.isArray(s.tiles)) s.tiles = s.tiles.filter(x => { if (x && x.k === 'mine') { back(x.r, false); return false; } return true; });
      for (const lv in s.fixedTiles || {}) if (Array.isArray(s.fixedTiles[lv])) s.fixedTiles[lv] = s.fixedTiles[lv].filter(x => { if (x && x.k === 'mine') { back(x.rar, x.ch === undefined); return false; } return true; });
    }
    if (!s.fx1 && s.lab) {
      s.fx1 = true;
      for (const [id, dp, max] of [['l-eco-vmax', 6, 2], ['l-eco-vmax2', 15, 3]]) { const l = Math.min(max, s.lab[id] || 0); if (l > 0 && HX.labCost) M.refundLab(s, { id, b: 'eco', dp, cost: HX.labCost('eco', dp), eff: [] }, 0, l); else delete s.lab[id]; }
      for (const n of HX.LAB_TREE || []) if (n.special === 'tiers' && n.max === 3 && (s.lab[n.id] || 0) > 3) M.refundLab(s, n, 3, s.lab[n.id]);
    }
    if (s.lab && s.levels && HX.LAB_TREE && HX.labStars) {
      let n0 = 0, c0 = 0;
      for (const n of HX.LAB_TREE) { const l = M.lvl(s, n); if (!l || n.root || !M.starGate(s, n)) continue; const before = s.credits; M.refundLab(s, n, 0, l); n0++; c0 += s.credits - before; }
      if (n0) s.refund = { n: ((s.refund && s.refund.n) || 0) + n0, c: ((s.refund && s.refund.c) || 0) + c0 };
    }
    s.keys = s.keys || [];
    while (s.keys.length < HX.KEYS.length) s.keys.push(0);
    for (const x of s.tiles || []) delete x.ch;
    delete s.inbox;
    return s;
  };
  M.merge = function (server) {
    const s = Object.assign(M.fresh(), JSON.parse(JSON.stringify(server))), p = M.prefs();
    for (const k of M.PREFS) if (p[k] !== undefined) s[k] = p[k];
    s.opt = Object.assign({}, M.OPT, s.opt || {});
    s.seen = s.seen || {}; s.mods = s.mods || {};
    const ui = s.ui || {};
    s.seen = Object.assign({}, ui.seen || {}, s.seen);
    if (ui.news && HX.NEWS && ui.news === HX.NEWS[0].v) s.news = ui.news;
    if (M.useUi) {
      if (typeof ui.sound === 'boolean') s.sound = ui.sound;
      if (typeof ui.music === 'boolean') s.music = ui.music;
      if (ui.lang === 'en' || ui.lang === 'fr') s.lang = ui.lang;
      if (ui.opt && typeof ui.opt === 'object') s.opt = Object.assign({}, M.OPT, s.opt, ui.opt);
    }
    return M.fix(s);
  };
  M.load = function () {
    let s = null;
    try { s = JSON.parse(store.get('hexline.none')); } catch (e) { s = null; }
    const f = M.fresh();
    if (!s || typeof s !== 'object') return f;
    for (const k in f) if (s[k] === undefined) s[k] = f[k];
    s.opt = Object.assign({}, M.OPT, s.opt || {});
    while (s.mineral.length < 5) s.mineral.push(0);
    for (const id in s.levels) {
      const r = s.levels[id];
      if (!r.obj) r.obj = [(r.stars || 0) >= 1 || !!r.cleared, (r.stars || 0) >= 2, (r.stars || 0) >= 3];
      r.stars = r.obj.filter(Boolean).length;
    }
    for (const id in s.lab) if (s.lab[id] === true) s.lab[id] = 1;
    const sids = new Set(HX.STAR_TREE.map(n => n.id));
    for (const id in s.star) if (!sids.has(id)) delete s.star[id];
    if (s.v < 4) s.opt.keepSpeed = true;
    if (s.v < 5) for (const k of HX.ATTACK_KINDS) s.usage[k] = Math.max(s.usage[k] || 0, Math.round((s.stats.kills || 0) * .2));
    while (s.keys.length < HX.KEYS.length) s.keys.push(0);
    s.gems = Object.assign({ credits: 0, loot: 0 }, s.gems);
    s.v = 5;
    return s;
  };
  M.save = s => { const p = {}; for (const k of M.PREFS) p[k] = s[k]; store.set(KEY, JSON.stringify(p)); if (M.onSave) M.onSave(s); };

  M.rec = (s, id) => s.levels[id] || { obj: [false, false, false], stars: 0, best: 0, endless: 0 };
  M.totalStars = s => HX.LEVELS.filter(L => !L.tutorial && !L.exp).reduce((a, L) => a + M.rec(s, L.id).stars, 0);
  M.sectorStars = (s, sec) => HX.LEVELS.filter(L => L.sector === sec).reduce((a, L) => a + M.rec(s, L.id).stars, 0);
  M.spentStars = s => HX.STAR_TREE.filter(n => s.star[n.id]).reduce((a, n) => a + n.cost, 0);
  M.freeStars = s => M.totalStars(s) - M.spentStars(s);
  M.cleared = (s, L) => L.tutorial ? !!M.rec(s, L.id).done : !!M.rec(s, L.id).obj[0];
  M.unlocked = function (s, i) {
    const L = HX.LEVELS[i], prev = HX.LEVELS[i - 1];
    if (L.tutorial) return i === 0 || M.cleared(s, prev);
    if (L.id === '1-1') return M.cleared(s, HX.LEVELS.find(x => x.id === 'T-4'));
    return !!prev && !prev.tutorial && M.cleared(s, prev);
  };
  M.sectorDone = (s, sec) => HX.LEVELS.filter(L => L.sector === sec).every(L => M.rec(s, L.id).stars === 3);
  M.boostFor = function (s, L) {
    if (!L || L.tutorial || L.exp || !M.sectorDone(s, L.sector)) return null;
    const ms = HX.BOOST.hours * 3600000, slot = Math.floor(Date.now() / ms);
    const lv = HX.LEVELS.filter(x => x.sector === L.sector);
    if (lv[(slot + L.sector * 7) % lv.length] !== L) return null;
    const B = M.buffs(s);
    const kind = HX.BOOST.kinds[(slot + L.sector) % HX.BOOST.kinds.length], out = { kind, credits: 1, loot: 1, dust: 1, mineral: 1, until: (slot + 1) * ms };
    if (kind === 'credits') { out.credits = Math.min(HX.BOOST.maxCredits, HX.BOOST.credits + B.boostCredits); out.loot = Math.min(HX.BOOST.maxLoot, HX.BOOST.loot + B.boostLoot); }
    else out[kind] = Math.min(HX.BOOST.maxDrop, HX.BOOST[kind] + B.boostLoot * 2);
    return out;
  };
  M.voidOpen = s => HX.LEVELS.filter(L => !L.tutorial && !L.exp).every(L => M.rec(s, L.id).stars === 3);
  M.modsOpen = (s, id) => M.rec(s, id).stars === 3;

  M.lvl = (s, n) => n.root ? 1 : (s.lab[n.id] === true ? 1 : (s.lab[n.id] || 0));
  M.labCap = n => typeof n.inf === 'number' ? n.inf : n.inf ? Infinity : (n.max || 1);
  M.effMul = (n, l) => !l ? 0 : n.inf || n.lin ? l : 1 + HX.LVL_STEP * (l - 1);
  M.s6Best = s => HX.LEVELS.filter(L => L.sector === 6).reduce((m, L) => { const r = M.rec(s, L.id); return Math.max(m, r.best || 0, r.endless || 0); }, 0);
  M.endGate = (s, n) => {
    const p = HX.LAB_TREE.find(o => o.id === n.parent), pl = M.lvl(s, p);
    if (pl < M.labCap(p)) return { lvl: true, p, need: M.labCap(p), have: pl };
    if (M.lvl(s, n) === 0) { const six = HX.LEVELS.filter(L => L.sector === 6), have = six.filter(L => M.rec(s, L.id).stars === 3).length; return have >= six.length ? null : { goal: 's6', need: six.length, have }; }
    const have = M.s6Best(s), need = HX.TIER_END.s6Waves;
    return have >= need ? null : { goal: 'w6', need, have };
  };
  M.starGate = (s, n) => { const need = n.dp && !n.root && HX.labStars ? HX.labStars(n.dp) : 0; if (!need) return null; const have = M.totalStars(s); return have >= need ? null : { goal: 'stars', need, have }; };
  M.gate = (s, n) => { const sg = M.starGate(s, n); if (sg) return sg; if (n.end) return M.endGate(s, n); if (n.needLvl) { const p = HX.LAB_TREE.find(o => o.id === n.parent), have = M.lvl(s, p); return have >= n.needLvl ? null : { lvl: true, p, need: n.needLvl, have }; } if (!n.req) return null; const [k, need] = n.req, have = (s.usage || {})[k] || 0; return have >= need ? null : { k, need, have }; };

  M.buffs = function (s) {
    const B = HX.Engine.defaultBuffs();
    const add = (t, k, v) => {
      if (B[t] !== null && typeof B[t] === 'object') { if (k === 'all' || !k) { for (const q in B[t]) B[t][q] += v; } else if (B[t][k] !== undefined) B[t][k] += v; }
      else if (t in B) B[t] += v;
    };
    for (const n of HX.STAR_TREE) if (s.star[n.id]) for (const [t, k, v] of n.eff) add(t, k, v);
    for (const n of HX.LAB_TREE) { const l = M.lvl(s, n); if (l && !n.root) for (const [t, k, v] of n.eff) add(t, k, v * M.effMul(n, l)); }
    for (const k in s.coreLvl || {}) B.core[k] = s.coreLvl[k];
    B.abilCd = Math.max(.35, B.abilCd);
    for (const k of HX.TOWER_KINDS) B.cost[k] = Math.max(.4, B.cost[k]);
    B.slow = Math.min(.2, B.slow);
    B.xpShare = Math.min(.5, B.xpShare);
    B.sellBack = Math.min(.25, B.sellBack);
    B.upgCost = Math.max(.5, B.upgCost);
    for (const k of HX.TOWER_KINDS) B.lvlMax[k] = Math.min(HX.XP.cap, B.lvlMax[k]);
    B.speedMax = Math.min(5, B.speedMax);
    return B;
  };

  M.nodeState = function (s, tree, n) {
    if (n.root) return 'owned';
    if (tree === 'star') {
      if (s.star[n.id]) return 'owned';
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const gx = n.gx + dx, gy = n.gy + dy; return (gx === 0 && gy === 0) || s.star[`s-${gx}_${gy}`]; });
      return near ? 'open' : 'locked';
    }
    const p = HX.LAB_TREE.find(o => o.id === n.parent);
    if (!(p.root || M.lvl(s, p) >= 1)) return 'locked';
    const l = M.lvl(s, n);
    if (!l && M.gate(s, n)) return 'gated';
    if (l >= M.labCap(n)) return 'owned';
    return l >= 1 ? 'owned open' : 'open';
  };

  M.nodeCost = function (s, n) {
    const L = M.lvl(s, n);
    if (L === 0) return n.cost;
    if (!n.inf) {
      const f = Math.pow(1.7, L), g = 1 + L * .4;
      return { credits: Math.round(n.cost.credits * f / 10) * 10, dust: n.cost.dust.map(([k, r, q]) => [k, r, Math.ceil(q * g)]), ingot: n.cost.ingot.map(([k, q]) => [k, Math.ceil(q * g)]), mineral: n.cost.mineral.map(([k, q]) => [k, Math.ceil(q * g)]), relic: n.cost.relic, void: 0 };
    }
    const f = Math.pow(1.45, L), g = 1 + L * .15;
    const c = {
      credits: Math.round(n.cost.credits * f / 10) * 10,
      dust: n.cost.dust.map(([k, r, q]) => [k, r, Math.ceil(q * g)]),
      ingot: n.cost.ingot.map(([k, q]) => [k, Math.ceil(q * g)]),
      mineral: n.cost.mineral.map(([k, q]) => [k, Math.ceil(q * g)]),
      relic: n.cost.relic, void: 0
    };
    if (L >= HX.LAB_CAP && n.special !== 'asc') c.void = (L - HX.LAB_CAP + 1) * 3;
    if (n.special === 'asc') c.void = 2 + Math.floor(L / 3);
    return c;
  };
  M.missing = function (s, tree, n) {
    if (tree === 'star') return M.freeStars(s) >= n.cost ? [] : [['star', n.cost - M.freeStars(s)]];
    const c = M.nodeCost(s, n), out = [];
    if (M.gate(s, n)) out.push(['usage']);
    if (s.credits < c.credits) out.push(['credits']);
    for (const [k, r, q] of c.dust) if ((s.dust[k] || [0, 0, 0])[RK.indexOf(r)] < q) out.push(['dust', k]);
    for (const [k, q] of c.ingot || []) if (s.ingot[HX.INGOT_KEYS.indexOf(k)] < q) out.push(['ingot', k]);
    for (const [k, q] of c.mineral || []) if (s.mineral[HX.MINERAL_KEYS.indexOf(k)] < q) out.push(['mineral', k]);
    for (const [b, q] of c.relic || []) if ((s.relics[b] || 0) < q) out.push(['relic', b]);
    if (c.void && s.void < c.void) out.push(['void']);
    return out;
  };
  M.buy = function (s, tree, n) {
    const st = M.nodeState(s, tree, n);
    if (!st.includes('open') || M.missing(s, tree, n).length) return false;
    if (tree === 'star') s.star[n.id] = true;
    else {
      const c = M.nodeCost(s, n);
      s.credits -= c.credits;
      for (const [k, r, q] of c.dust) s.dust[k][RK.indexOf(r)] -= q;
      for (const [k, q] of c.ingot || []) s.ingot[HX.INGOT_KEYS.indexOf(k)] -= q;
      for (const [k, q] of c.mineral || []) s.mineral[HX.MINERAL_KEYS.indexOf(k)] -= q;
      for (const [b, q] of c.relic || []) s.relics[b] -= q;
      if (c.void) s.void -= c.void;
      s.lab[n.id] = M.lvl(s, n) + 1;
    }
    M.save(s);
    return true;
  };
  M.resetStars = function (s) { s.star = {}; M.save(s); };

  M.creditMult = function (s, mods) {
    const B = M.buffs(s);
    let bonus = 0;
    for (const k in mods) if (mods[k] && HX.MODS[k]) bonus += HX.MODS[k].credits;
    bonus += HX.threatCredits(mods.threat || 0) - 1;
    return (1 + bonus * B.modMult) * B.credits;
  };
  M.lootMult = function (s, mods) {
    const B = M.buffs(s);
    let ml = 0;
    for (const k in mods) if (mods[k] && HX.MODS[k]) ml += HX.MODS[k].loot || 0;
    return B.drop * HX.threatDrop(mods.threat || 0) * (1 + ml * B.modMult);
  };
  M.addTile = function (s, k, r) {
    s.tiles = s.tiles || []; s.tileSeq = (s.tileSeq || 0) + 1;
    s.tiles.push({ id: s.tileSeq, k, r });
  };
  M.tileCap = (s, levelId) => HX.TILE_FIXED_MAX + ((s.tileSlots || {})[levelId] || 0);
  M.buySlot = function (s, levelId) {
    const idx = HX.LEVELS.findIndex(L => L.id === levelId);
    if (idx < 0 || HX.LEVELS[idx].tutorial || !M.unlocked(s, idx)) return false;
    const L = HX.Engine.layout(HX.LEVELS[idx]), free = HX.Engine.cols(HX.LEVELS[idx]) * HX.Engine.rows(HX.LEVELS[idx]) - L.road.size;
    if (M.tileCap(s, levelId) >= free) return false;
    s.tileSlots = s.tileSlots || {};
    const k = s.tileSlots[levelId] || 0, cost = HX.TILE_SLOT(k);
    if (s.credits < cost.cr || s.void < cost.v) return false;
    s.credits -= cost.cr; s.void -= cost.v;
    s.tileSlots[levelId] = k + 1;
    M.save(s);
    return true;
  };
  M.placed = (s, levelId) => (s.fixedTiles || {})[levelId] || [];
  M.enchant = function (s, levelId, c, r) {
    const x = M.placed(s, levelId).find(f => f.c === c && f.r === r);
    if (!x || x.ch === undefined) return false;
    const cost = HX.TILE_ENCHANT[x.rar];
    if (s.credits < cost.cr || s.void < cost.v) return false;
    s.credits -= cost.cr; s.void -= cost.v;
    delete x.ch;
    M.save(s);
    return true;
  };
  M.sellTiles = function (s, k, r, n) {
    const list = (s.tiles || []).filter(x => x.k === k && x.r === r);
    if (!list.length) return false;
    n = Math.max(1, Math.min(n | 0, list.length));
    for (const x of list.slice(0, n)) s.tiles.splice(s.tiles.indexOf(x), 1);
    s.credits += HX.TILE_RAR[r].sell * n;
    M.save(s);
    return n;
  };
  M.mergeTiles = function (s, k, r) {
    const list = (s.tiles || []).filter(x => x.k === k && x.r === r);
    if (r >= HX.TILE_RAR.length - 1 || list.length < HX.TILE_MERGE) return false;
    for (const x of list.slice(0, HX.TILE_MERGE)) s.tiles.splice(s.tiles.indexOf(x), 1);
    M.addTile(s, k, r + 1);
    M.save(s);
    return true;
  };
  M.tileFinish = function (s, G, levelId) {
    s.fixedTiles = s.fixedTiles || {};
    const list = (s.fixedTiles[levelId] || []).slice();
    for (const id of G.tileUsed || []) {
      const i = (s.tiles || []).findIndex(x => x.id === id), key = Object.keys(G.tiles).find(q => G.tiles[q].id === id);
      if (i < 0 || !key) continue;
      const tl = s.tiles.splice(i, 1)[0], [c, r] = key.split(',').map(Number);
      list.push({ c, r, k: tl.k, rar: tl.r, ch: HX.TILE_RAR[tl.r].runs });
    }
    for (const x of list) if (x.ch !== undefined) x.ch--;
    const left = list.filter(x => x.ch === undefined || x.ch > 0);
    if (left.length) s.fixedTiles[levelId] = left; else delete s.fixedTiles[levelId];
  };
  M.addLoot = function (s, loot) {
    for (const tl of loot.tiles || []) M.addTile(s, tl.k, tl.r);
    for (const k in loot.dust) { const bag = s.dust[k] || (s.dust[k] = [0, 0, 0]); loot.dust[k].forEach((q, i) => bag[i] += q); }
    for (const b in loot.relics) s.relics[b] = (s.relics[b] || 0) + loot.relics[b];
    loot.ingot.forEach((q, i) => s.ingot[i] += q);
    loot.mineral.forEach((q, i) => s.mineral[i] += q);
    s.void += loot.void || 0;
  };
  M.useGem = function (s, kind, r) {
    if (!s.gems[kind] || r.used[kind]) return false;
    s.gems[kind]--; r.used[kind] = true;
    if (kind === 'credits') s.credits += r.credits; else M.addLoot(s, r.loot);
    M.save(s);
    return true;
  };
  M.topSector = s => Math.max(1, ...HX.LEVELS.map((L, i) => !L.tutorial && !L.exp && M.unlocked(s, i) ? L.sector : 1));
  M.openChests = function (s, rar, n) {
    const all = [], seen = {};
    for (let i = 0; i < n; i++) { const r = M.openChest(s, rar); if (!r) break; for (const x of r) { const k = x.type + '|' + x.key + '|' + x.tier; if (seen[k]) seen[k].q += x.q; else all.push(seen[k] = Object.assign({}, x)); } }
    return all.length ? all : null;
  };
  M.openChest = function (s, rar) {
    if (!s.keys[rar] || !HX.CHEST_LOOT[rar]) return null;
    s.keys[rar]--;
    const sec = M.topSector(s), rw = HX.SECTORS[sec].reward, R = Math.random, pick = a => a[Math.floor(R() * a.length)], out = [];
    const kinds = [...new Set(HX.LEVELS.filter((L, i) => !L.tutorial && L.sector <= sec && M.unlocked(s, i)).map(L => L.main))];
    const add = (type, key, q, tier) => { q = Math.max(1, Math.round(q)); if (type === 'ingot' || type === 'mineral') tier = key; out.push({ type, key, q, tier });
      if (type === 'dust') { const bag = s.dust[key] || (s.dust[key] = [0, 0, 0]); bag[tier] += q; }
      else if (type === 'ingot') s.ingot[key] += q; else if (type === 'mineral') s.mineral[key] += q;
      else if (type === 'relic') s.relics[key] = (s.relics[key] || 0) + q; else if (type === 'credits') s.credits += q;
      else if (type === 'gem') s.gems[key] += q; else if (type === 'void') s.void += q; else if (type === 'core') s.cores[key] = (s.cores[key] || 0) + q; else if (type === 'tile') for (let i = 0; i < q; i++) M.addTile(s, key, tier); };
    const boss = () => pick(kinds.map(k => HX.LEVELS.find(L => L.main === k && !L.tutorial).boss));
    const wpick = list => { let x = R(); for (const [v, w] of list) { if ((x -= w) < 0) return v; } return list[list.length - 1][0]; };
    for (const e of HX.CHEST_LOOT[rar]) {
      if (e.need === 'void' && !M.voidOpen(s)) continue;
      for (let n = 0; n < (e.n || 1); n++) {
        if (R() >= (e.p === undefined ? 1 : e.p)) continue;
        const [lo, hi] = e.q ? e.q({ sec, rw }) : [1, 1], q = lo + R() * (hi - lo);
        if (e.t === 'dust') add('dust', pick(kinds), q, e.tier);
        else if (e.t === 'ingot') add('ingot', e.tier, q);
        else if (e.t === 'mineral') add('mineral', Math.floor(R() * sec), q);
        else if (e.t === 'relic') add('relic', boss(), q);
        else if (e.t === 'gem') add('gem', e.key || (R() < .5 ? 'credits' : 'loot'), q);
        else if (e.t === 'core') add('core', pick(HX.ATTACK_KINDS), q);
        else if (e.t === 'tile') add('tile', HX.tilePick(R, sec), q, wpick(e.rar));
        else add(e.t, null, q);
      }
    }
    M.save(s);
    return out;
  };
  const dayKey = () => { const d = new Date(); return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`; };
  M.daily = function (s) {
    const day = dayKey();
    if (s.daily && s.daily.day === day && s.daily.list.length >= HX.DAILY_N) return s.daily;
    const keep = s.daily && s.daily.day === day ? s.daily.list : [];
    let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) % 2147483647;
    const R = () => (h = h * 16807 % 2147483647) / 2147483647;
    const sec = M.topSector(s), types = HX.DAILY.filter(x => x !== 'endless' || HX.LEVELS.some(L => M.modsOpen(s, L.id)));
    const pick = keep.map(c => c.type);
    for (let g = 0; pick.length < Math.min(HX.DAILY_N, types.length) && g < 500; g++) { const x = types[Math.floor(R() * types.length)]; if (!pick.includes(x)) pick.push(x); }
    const list = pick.map((type, i) => {
      if (keep[i]) return Object.assign(keep[i], { slot: i });
      const c = { type, have: 0, done: false, claimed: false, slot: i };
      if (type === 'kill') { c.k = HX.ATTACK_KINDS[Math.floor(R() * 4)]; c.need = { pulse: 500, burst: 380, stasis: 1900, needle: 100 }[c.k] * (1 + sec * .3); }
      else if (type === 'waves') c.need = 75 + sec * 12;
      else if (type === 'win') c.need = 3;
      else if (type === 'duel') c.need = 1;
      else if (type === 'energized') c.need = 5;
      else if (type === 'boss') c.need = 5 + sec;
      else if (type === 'mine') c.need = 10 + sec * 3;
      else c.need = 25;
      c.need = Math.round(c.need);
      return c;
    });
    s.daily = { day, list };
    M.save(s);
    return s.daily;
  };
  const statOf = (G, type, win, waves) => type === 'kills' ? G.kills : type === 'waves' ? waves : type === 'energized' ? G.enKills : type === 'boss' ? G.bossKills : type === 'mine' ? G.mined : 0;
  M.dailyProgress = function (s, G, win, waves) {
    const D = M.daily(s);
    for (const c of D.list) {
      if (c.done) continue;
      const add = c.type === 'kill' ? (G.usage[c.k] || 0) : c.type === 'waves' ? waves : c.type === 'win' ? (win && !G.endless ? 1 : 0) : c.type === 'duel' ? (G.isDuel ? 1 : 0) : c.type === 'energized' ? G.enKills : c.type === 'boss' ? G.bossKills : c.type === 'mine' ? G.mined : (G.endless ? Math.max(c.have, waves) - c.have : 0);
      c.have = Math.min(c.need, c.have + add);
      if (c.have >= c.need) c.done = true;
    }
    const Q = M.quick(s);
    for (const c of Q.list) {
      if (c.done) continue;
      c.have = Math.min(c.need, c.have + statOf(G, c.type, win, waves));
      if (c.have >= c.need) c.done = true;
    }
  };
  M.dailyReward = (s, c) => { const key = HX.DAILY_KEYS[c.slot] === undefined ? -1 : HX.DAILY_KEYS[c.slot]; return { key, credits: Math.round(260 * HX.SECTORS[M.topSector(s)].reward * (c.slot + 1) * (key < 0 ? 1.8 : 1) / 10) * 10 }; };
  M.claimDaily = function (s, i) {
    const c = M.daily(s).list[i];
    if (!c || !c.done || c.claimed) return null;
    const r = M.dailyReward(s, c);
    c.claimed = true; if (r.key >= 0) s.keys[r.key]++; s.credits += r.credits;
    const D = M.daily(s);
    if (!D.bonus && D.list.every(x => x.claimed)) { D.bonus = true; s.keys[HX.DAILY_BONUS]++; r.bonus = HX.DAILY_BONUS; }
    M.save(s);
    return r;
  };
  M.quick = function (s, now = Date.now()) {
    const win = Math.floor(now / HX.QUICK.every);
    if (s.quick && s.quick.win === win) return s.quick;
    let h = (win * 2654435761) % 2147483647 || 7;
    const R = () => (h = h * 16807 % 2147483647) / 2147483647;
    const sec = M.topSector(s), types = HX.QUICK.types.filter(x => x !== 'mine' || sec >= 1), pick = [];
    while (pick.length < HX.QUICK.n) { const x = types[Math.floor(R() * types.length)]; if (!pick.includes(x)) pick.push(x); }
    const need = { kills: 120 + 30 * sec, waves: 12 + 2 * sec, energized: 1, boss: 1, mine: 3 + sec };
    s.quick = { win, ends: (win + 1) * HX.QUICK.every, list: pick.map((type, i) => ({ type, need: need[type], have: 0, done: false, claimed: false, slot: i })) };
    return s.quick;
  };
  M.quickReward = function (s, c) {
    const sec = M.topSector(s), rw = HX.SECTORS[sec].reward;
    const kind = (HX.LEVELS.filter((L, i) => !L.tutorial && !L.exp && M.unlocked(s, i)).pop() || HX.LEVELS.find(L => !L.tutorial)).main;
    return [{ type: 'credits', q: Math.round(120 * rw / 10) * 10 }, { type: 'dust', k: kind, q: Math.round(12 * (1 + .3 * sec)) }, { type: 'credits', q: Math.round(260 * rw / 10) * 10 }][c.slot];
  };
  M.claimQuick = function (s, i) {
    const c = M.quick(s).list[i];
    if (!c || !c.done || c.claimed) return null;
    const r = M.quickReward(s, c);
    c.claimed = true;
    if (r.type === 'credits') s.credits += r.q; else if (r.type === 'key') s.keys[0] += r.q; else { const bag = s.dust[r.k] || (s.dust[r.k] = [0, 0, 0]); bag[0] += r.q; }
    M.save(s);
    return r;
  };
  M.coreUp = function (s, k) {
    if (k === 'prime') {
      const P = s.coreLvl.prime || 0, c = HX.PRIME.cost(P);
      if (!HX.primeOpen(s) || HX.ATTACK_KINDS.some(x => (s.cores[x] || 0) < c.cores) || s.credits < c.credits) return false;
      HX.ATTACK_KINDS.forEach(x => s.cores[x] -= c.cores); s.credits -= c.credits; s.coreLvl.prime = P + 1;
      M.save(s);
      return true;
    }
    const L = s.coreLvl[k] || 0;
    if (L >= HX.CORES.max) return false;
    const c = HX.CORES.cost(L);
    if ((s.cores[k] || 0) < c.cores || s.credits < c.credits) return false;
    s.cores[k] -= c.cores; s.credits -= c.credits; s.coreLvl[k] = L + 1;
    M.save(s);
    return true;
  };
  M.craftCost = function (type, tier, target) {
    if (type === 'dust' || type === 'ingot') { const c = HX.CRAFT[type][tier]; return c ? { q: c[0], cr: c[1] } : null; }
    if (type === 'mineral') { const to = target === undefined ? (tier + 1) % 5 : target; return to === tier ? null : { q: HX.CRAFT.mineral, cr: HX.CRAFT.mineralCr * (to + 1), to }; }
    return null;
  };
  M.have = function (s, type, key, tier) {
    if (type === 'dust') return (s.dust[key] || [0, 0, 0])[tier];
    if (type === 'ingot') return s.ingot[tier];
    if (type === 'mineral') return s.mineral[tier];
    if (type === 'relic') return s.relics[key] || 0;
    if (type === 'void') return s.void;
    return 0;
  };
  const addTo = function (s, type, key, tier, q) {
    if (type === 'dust') { const bag = s.dust[key] || (s.dust[key] = [0, 0, 0]); bag[tier] += q; }
    else if (type === 'ingot') s.ingot[tier] += q;
    else if (type === 'mineral') s.mineral[tier] += q;
    else if (type === 'relic') s.relics[key] = (s.relics[key] || 0) + q;
    else if (type === 'void') s.void += q;
  };
  M.craft = function (s, type, key, tier, times = 1, target) {
    const c = M.craftCost(type, tier, target);
    if (!c) return 0;
    const to = c.to === undefined ? tier + 1 : c.to;
    let n = 0;
    while (n < times && M.have(s, type, key, tier) >= c.q && s.credits >= c.cr) { addTo(s, type, key, tier, -c.q); addTo(s, type, key, to, 1); s.credits -= c.cr; n++; }
    if (n) M.save(s);
    return n;
  };
  M.sellPrice = (type, key, tier) => type === 'relic' ? HX.SELL.relic : type === 'void' ? HX.SELL.void : HX.SELL[type][tier];
  M.sell = function (s, type, key, tier, q) {
    q = Math.min(q, M.have(s, type, key, tier));
    if (q <= 0) return 0;
    addTo(s, type, key, tier, -q);
    const cr = q * M.sellPrice(type, key, tier);
    s.credits += cr;
    M.save(s);
    return cr;
  };

  M.wheelCr = (w, rw) => Math.max(w.q, Math.round(w.q * rw / 1000) * 1000);
  M.spin = function (s, R = Math.random) {
    if (!(s.tickets > 0)) return null;
    s.tickets--;
    const tot = HX.WHEEL.reduce((a, x) => a + x.w, 0);
    let x = R() * tot, i = 0;
    for (; i < HX.WHEEL.length - 1; i++) { x -= HX.WHEEL[i].w; if (x < 0) break; }
    const w = HX.WHEEL[i], sec = M.topSector(s), rw = HX.SECTORS[sec].reward, out = { i, k: w.k };
    if (w.k === 'credits') { out.q = M.wheelCr(w, rw); s.credits += out.q; }
    else if (w.k === 'key') { s.keys[w.r] = (s.keys[w.r] || 0) + w.q; out.r = w.r; out.q = w.q; }
    else if (w.k === 'gem') { s.gems[w.g] += w.q || 1; out.g = w.g; out.q = w.q || 1; }
    else if (w.k === 'dust') { const kinds = [...new Set(HX.LEVELS.filter((L, j) => !L.tutorial && L.sector <= sec && M.unlocked(s, j)).map(L => L.main))]; out.items = []; for (let n = 0; n < 3 && kinds.length; n++) { const k = kinds[Math.floor(R() * kinds.length)], q = Math.round(200 * (1 + .3 * sec)); const bag = s.dust[k] || (s.dust[k] = [0, 0, 0]); bag[0] += q; bag[1] += 10; bag[2] += 1; out.items.push([k, q]); } }
    else if (w.k === 'mineral') { const mi = Math.max(0, sec - 1); out.mi = mi; out.q = 40 + 10 * sec; s.mineral[mi] += out.q; }
    else if (w.k === 'tile') { const k = HX.tilePick(R, sec), r = R() < .3 ? 3 : 2; M.addTile(s, k, r); out.t = k; out.r = r; }
    else if (w.k === 'cx2') { const now = Date.now(); s.cx2 = Math.max(s.cx2 || 0, now) + HX.CX2_MIN * 60000; out.until = s.cx2; }
    s.stats.spins = (s.stats.spins || 0) + 1;
    M.save(s);
    return out;
  };
  M.rankFinish = function (s, G, mult) {
    const win = G.over === 'win', waves = Math.max(0, win ? G.w : G.w - 1), secF = HX.SECTORS[G.def.sector].reward;
    const credits = Math.round(((waves * 6 + G.runCredits) * secF * M.creditMult(s, G.mods) + (G.enCredits || 0)) * mult);
    s.credits += credits;
    s.stats.cr = (s.stats.cr || 0) + credits; s.stats.ev = (s.stats.ev || 0) + 1;
    M.addLoot(s, G.loot);
    G.loot.keys.forEach((q, i) => s.keys[i] += q);
    for (const k in G.loot.cores) s.cores[k] = (s.cores[k] || 0) + G.loot.cores[k];
    s.stats.time = (s.stats.time || 0) + G.step / 60;
    M.dailyProgress(s, G, win, waves);
    for (const k in G.usage) s.usage[k] = (s.usage[k] || 0) + G.usage[k];
    s.stats.kills += G.kills;
    s.stats.runs++;
    if (win) s.stats.wins++;
    M.save(s);
    return { win, obj: [false, false, false], stars: 0, newStars: 0, waves, credits, first: false, evx: mult > 1 ? mult : 0, vault: 0, loot: G.loot, used: {}, badges: [] };
  };
  M.finish = function (s, G) {
    const L = G.def, sb = G.sb, rec = sb ? { obj: [false, false, false], stars: 0, best: 0, endless: 0 } : s.levels[L.id] || (s.levels[L.id] = { obj: [false, false, false], stars: 0, best: 0, endless: 0 });
    const win = G.over === 'win';
    const waves = Math.max(0, win ? G.w : G.w - 1);
    let obj = [false, false, false], newStars = 0, first = false;
    if (L.tutorial) { first = win && !rec.done; if (win) rec.done = true; }
    else if (!G.endless) {
      obj = HX.Engine.objectives(G);
      first = obj[0] && !rec.obj[0];
      const before = rec.stars;
      rec.obj = rec.obj.map((v, i) => v || obj[i]);
      rec.stars = rec.obj.filter(Boolean).length;
      newStars = rec.stars - before;
      rec.best = Math.max(rec.best || 0, waves);
    } else rec.endless = Math.max(rec.endless || 0, waves);
    const secF = HX.SECTORS[L.sector].reward * (sb ? HX.sandboxRw(sb) : 1);
    let base = (waves * 6 + G.runCredits) * secF;
    if (win && !G.endless) base += 150 * newStars * secF + (first ? 250 * secF : 0);
    const credits = Math.round((base * M.creditMult(s, G.mods) + G.vaultCredits * M.buffs(s).credits + (G.enCredits || 0)) * G.boost.credits * (G.cx2 ? 2 : 1));
    s.stats.cr = (s.stats.cr || 0) + credits; s.stats.lv = s.stats.lv || {}; if (!sb) s.stats.lv[L.id] = (s.stats.lv[L.id] || 0) + 1;
    s.credits += credits;
    M.addLoot(s, G.loot);
    s.stats.time = (s.stats.time || 0) + G.step / 60;
    if (!G.def.tutorial && !sb) M.tileFinish(s, G, G.def.id);
    G.loot.keys.forEach((q, i) => s.keys[i] += q);
    for (const k in G.loot.cores) s.cores[k] = (s.cores[k] || 0) + G.loot.cores[k];
    const badges = [];
    if (G.endless && waves >= 20) for (const [th, v] of HX.THREAT_BADGES) if (G.threat >= th && !s.badges[th]) { s.badges[th] = true; s.void += v; badges.push([th, v]); }
    M.dailyProgress(s, G, win, waves);
    for (const k in G.usage) s.usage[k] = (s.usage[k] || 0) + G.usage[k];
    s.stats.kills += G.kills;
    s.stats.runs++;
    if (win) s.stats.wins++;
    M.save(s);
    return { win, obj, stars: rec.stars, newStars, waves, credits, first, vault: Math.round(G.vaultCredits), loot: G.loot, used: {}, badges };
  };

  HX.Meta = M;
})();
