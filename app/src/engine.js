var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const E = {};
  const T = () => HX.TOWERS;

  function rng(G) {
    return () => { let seed = G.rs | 0; seed = seed + 0x6D2B79F5 | 0; G.rs = seed; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  const bOf = (G, t) => G.coop && t && (t.o | 0) !== (G.pl | 0) ? G.B2 : G.B;
  E.bOf = bOf;
  E.persp = function (G, p) {
    if (!G.coop || (G.pl | 0) === p) return;
    const c = G.coins; G.coins = G.coins2; G.coins2 = c;
    const b = G.B; G.B = G.B2; G.B2 = b;
    const ti = G.tileInv; G.tileInv = G.tileInv2; G.tileInv2 = ti;
    const tc = G.tileCap; G.tileCap = G.tileCap2; G.tileCap2 = tc;
    G.pl = p;
  };
  E.mine = (G, t) => !G.coop || (t.o | 0) === (G.pl | 0);
  E.tilesLeft = G => G.tileCap - (G.coop ? Object.values(G.tiles).filter(x => (x.o | 0) === (G.pl | 0)).length : Object.keys(G.tiles).length);
  E.cols = def => def.cols || HX.COLS;
  E.rows = def => def.rows || HX.ROWS;
  E.layout = function (def) {
    const road = new Set(), samples = [], paths = (def.paths || [def.path]).map(path => {
      const pts = [[path[0][0] + .5, -.9], ...path.map(([c, r]) => [c + .5, r + .5])];
      const seg = [];
      let len = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); len += l; }
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i], b = path[i + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) road.add(`${a[0] + Math.sign(b[0] - a[0]) * k},${a[1] + Math.sign(b[1] - a[1]) * k}`);
      }
      for (let d = 0; d <= len; d += .25) samples.push(at(pts, seg, d));
      return { pts, seg, len };
    });
    const p0 = paths[0];
    return { paths, pts: p0.pts, seg: p0.seg, len: p0.len, road, samples, core: p0.pts[p0.pts.length - 1] };
  };
  function at(pts, seg, d) {
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i]) { const t = d / seg[i], a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
      d -= seg[i];
    }
    const z = pts[pts.length - 1]; return [z[0], z[1], Math.PI / 2];
  }
  E.at = (G, d, p) => { const P = G.L.paths[p | 0] || G.L.paths[0]; return at(P.pts, P.seg, Math.max(0, d)); };
  E.left = (G, e) => (G.L.paths[e.p | 0] || G.L.paths[0]).len - e.d;

  E.defaultBuffs = function () {
    const per = v => Object.fromEntries(HX.TOWER_KINDS.map(k => [k, v]));
    return { core: per(0), dmg: per(1), rate: per(1), range: per(1), cost: per(1), lvlMax: per(HX.XP.start), startLvl: per(0), tiers: per(0), vaultMax: 0, relicDrop: 1, radiant: 1, bossDmg: 1, upgCost: 1, sellBack: 0, mine: 1, xpShare: 0, boostCredits: 0, boostLoot: 0, xp: 1, crit: 0, critDmg: 1, slow: 0, slowDur: 1, splash: 1, startCoins: 0, lives: 0, killCoins: 1, enCredits: 1, callBonus: 1, barrageDmg: 1, haltDur: 0, harvestDur: 0, abilCd: 1, drop: 1, credits: 1, vault: 1, speedMax: 3, threatCap: 0, modMult: 1 };
  };

  E.hpMul = w => (1 + .1 * (w - 1)) * Math.pow(1.058, w - 1);
  E.diff = (G, w) => G.mul * (1 + ((G.rdiff || G.def.diff || 1) - 1) * (.3 + .7 * Math.min(1, (w - 1) / 15)));

  E.create = function (levelIdx, opt = {}) {
    const def = opt.sb ? HX.sandboxDef(opt.sb, opt.sb.seed) : levelIdx === -1 && opt.duelDef ? Object.assign({}, HX.levelDef(-1), opt.duelDef) : HX.levelDef(levelIdx);
    const rk = opt.ranked || null, hell = !!rk && rk.mode !== 'f';
    const B = hell ? E.defaultBuffs() : (opt.buffs || E.defaultBuffs());
    if (hell) for (const k in B.lvlMax) B.lvlMax[k] = HX.RANKED.lvlMax;
    const mods = opt.mods || {};
    const lives = mods.glass || hell ? 1 : HX.LIVES + Math.round(B.lives);
    const endless = (!!opt.endless || !!rk) && !def.tutorial;
    const maxW = rk ? (hell ? HX.RANKED.maxW : HX.RANKED.fullMaxW) : endless ? Infinity : (def.waves || HX.WAVES);
    let ml = 0;
    for (const k in mods) if (mods[k] && HX.MODS[k]) ml += HX.MODS[k].loot || 0;
    const G = {
      duelDef: levelIdx === -1 && opt.duelDef ? opt.duelDef : null, ranked: rk, rdiff: rk ? HX.RANKED.diff : 0, step: 0, usage: {}, enKills: 0, mined: 0, modLoot: (1 + ml * (B.modMult || 1)) * (opt.sb ? HX.sandboxRw(opt.sb) : 1), sb: opt.sb || null,
      idx: levelIdx, def, L: E.layout(def), B, mods, endless, mul: HX.SECTORS[def.sector].mul,
      coins: hell ? HX.RANKED.coins : HX.START_COINS + B.startCoins, lives, maxLives: lives, w: 0, maxW,
      timer: 0, running: false, queue: [], enemies: [], towers: {}, proj: [], fx: [], ev: [], time: 0, over: null,
      loot: { dust: {}, relics: {}, ingot: [0, 0, 0], mineral: [0, 0, 0, 0, 0], void: 0, keys: [0, 0, 0], cores: {}, tiles: [] },
      tiles: {}, tileInv: (opt.tileInv || []).map(x => ({ id: x.id, k: x.k, r: x.r })), tileUsed: [], tileCap: opt.tileCap | 0,
      threat: rk ? 0 : Math.max(0, Math.min(HX.THREAT.cap, HX.THREAT.max + B.threatCap, mods.threat || 0)), runCredits: 0,
      dmgBy: {}, dmgBoss: {}, abil: { barrage: def.tutorial ? 0 : HX.ABILITIES.barrage.start, halt: def.tutorial ? 0 : HX.ABILITIES.halt.start, harvest: 0 }, harvestNext: 0, lastCall: -99, harvestT: 0, kills: 0, uid: 0, vaultCredits: 0, enCredits: 0, exCredits: 0,
      bossTotal: def.boss ? Math.floor(maxW / 10) : 0, bossKills: 0, bossLeak: false, autoCall: !!opt.autoCall, voidOn: !!opt.voidOn && endless && !rk,
      rs: (opt.seed || (Date.now() & 0xffffff)) | 0, surge: rk ? null : opt.surge || null, cx2: !rk && !!opt.cx2, strikes: [], boost: opt.boost || { credits: 1, loot: 1 }, deposits: new Set((def.deposits || []).map(([c, r]) => `${c},${r}`))
    };
    if (opt.clamp && !rk && !opt.coop) G.clamp = true;
    if (opt.coop) { G.coop = true; G.pl = 0; G.B2 = opt.coop.B2; G.coins2 = HX.START_COINS + G.B2.startCoins; G.mul *= HX.COOP.hp; G.tileInv2 = (opt.coop.tileInv || []).map(x => ({ id: x.id, k: x.k, r: x.r })); G.tileCap2 = opt.coop.tileCap | 0; G.dmgO = [0, 0]; }
    G.depMin = {};
    if (def.depMin) (def.deposits || []).forEach(([c, r], i) => { G.depMin[`${c},${r}`] = def.depMin[i]; });
    for (const f of opt.fixed || []) if (HX.TILES[f.k]) { const key = `${f.c},${f.r}`; G.tiles[key] = { k: f.k, r: f.rar, fixed: true, ch: f.ch }; E.tileDeposit(G, key, f.k); }
    G.rnd = rng(G);
    return G;
  };
  E.tileAt = (G, key) => G.tiles && G.tiles[key];
  E.tileVal = tl => HX.TILES[tl.k].val[tl.r];
  const SKIP = { def: 1, L: 1, rnd: 1, fx: 1, ev: 1, log: 1, deposits: 1, proj: 1, bot: 1 };
  E.snapshot = function (G) {
    const o = {};
    for (const k in G) if (!SKIP[k]) o[k] = G[k];
    o.maxW = G.maxW === Infinity ? -1 : G.maxW;
    o.deposits = [...G.deposits];
    o.proj = G.proj.map(p => { const q = Object.assign({}, p); if (p.tgt) q.tgt = p.tgt.dead ? { dead: true } : p.tgt.id; if (p.t) q.t = G.towers[p.t.key] === p.t ? p.t.key : { lost: p.t }; return q; });
    return JSON.stringify(o);
  };
  E.restore = function (str) {
    const o = JSON.parse(str), G = o;
    towersV++;
    G.def = o.sb ? HX.sandboxDef(o.sb, o.sb.seed) : o.idx === -1 && o.duelDef ? Object.assign({}, HX.levelDef(-1), o.duelDef) : HX.levelDef(o.idx); G.L = E.layout(G.def);
    G.maxW = o.maxW === -1 ? Infinity : o.maxW;
    G.deposits = new Set(o.deposits);
    G.fx = []; G.ev = [];
    const byId = {}; for (const e of G.enemies) byId[e.id] = e;
    G.proj = o.proj.map(p => { if (p.tgt !== undefined && p.tgt !== null) p.tgt = typeof p.tgt === 'object' ? p.tgt : (byId[p.tgt] || { dead: true }); if (p.t) p.t = typeof p.t === 'string' ? G.towers[p.t] : p.t.lost; return p; });
    G.rnd = rng(G);
    return G;
  };

  E.allowed = (G, kind) => kind === 'clamp' ? !!G.clamp : !G.def.towers || G.def.towers.includes(kind);
  E.count = (G, kind) => { let n = 0; for (const k in G.towers) if (G.towers[k].kind === kind && E.mine(G, G.towers[k])) n++; return n; };
  const infl = G => G.mods.inflation ? 1.5 : 1;
  E.towerCost = (G, kind) => { const n = E.count(G, kind); return Math.round(T()[kind].cost * G.B.cost[kind] * Math.pow(T()[kind].growth || HX.COST_GROWTH, n) * Math.pow(HX.COST_STEEP.f, Math.max(0, n - HX.COST_STEEP.from)) * infl(G)); };
  E.upgradeCost = (G, t, br) => {
    const D = T()[t.kind], disc = G.B.cost[t.kind] * G.B.upgCost;
    if (br || t.tier < 3) return Math.round((br ? D.br[br].cost : D.up[t.tier - 1]) * disc * infl(G));
    const st = HX.TIER_STEPS[D.eco ? 'eco' : 'atk'];
    return Math.round(D.up[1] * st[Math.min(st.length - 1, t.tier - 3)] * Math.max(HX.TIER_DISC, disc) * infl(G));
  };
  E.atLimit = (G, kind) => !!G.mods.limit && !(kind && T()[kind].miner) && Object.values(G.towers).filter(t => !T()[t.kind].miner && (!G.coop || E.mine(G, t))).length >= HX.LIMIT_TOWERS;
  E.canPlace = (G, kind, c, r) => E.canBuild(G, c, r) && (G.deposits.has(`${c},${r}`) === !!T()[kind].miner);
  E.canBuild = (G, c, r) => c >= 0 && r >= 0 && c < E.cols(G.def) && r < E.rows(G.def) && !G.L.road.has(`${c},${r}`) && !G.towers[`${c},${r}`];

  E.tileDeposit = (G, key, k) => { const d = HX.TILES[k]; if (!d || d.mi === undefined || G.L.road.has(key)) return; G.deposits.add(key); G.depMin = G.depMin || {}; G.depMin[key] = d.mi; };
  E.vaultMax = G => HX.VAULT_MAX + (G.B.vaultMax || 0);
  E.vaultFull = G => E.count(G, 'vault') >= E.vaultMax(G);
  E.build = function (G, kind, c, r) {
    if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(T(), kind)) return null;
    const cost = E.towerCost(G, kind);
    if (G.over || !E.allowed(G, kind) || !E.canPlace(G, kind, c, r) || G.coins < cost || E.atLimit(G, kind) || (kind === 'vault' && E.vaultFull(G))) return null;
    G.coins -= cost;
    const t = { key: `${c},${r}`, kind, tier: 1, lvl: Math.min(Math.min(HX.XP.cap, Math.round(G.B.lvlMax[kind])), 1 + Math.round(G.B.startLvl[kind] || 0)), xp: 0, mt: 0, br: null, c, r, x: c + .5, y: r + .5, cd: 0, tick: 0, ang: -Math.PI / 2, kills: 0, dmg: 0, inv: cost, target: kind === 'needle' ? 'strong' : 'first', fireT: 0, earned: 0 };
    if (G.coop) t.o = G.pl | 0;
    if (kind === 'clamp') G.clampUsed = true;
    G.towers[t.key] = t;
    towersV++;
    G.ev.push({ type: 'build', x: t.x, y: t.y });
    return t;
  };
  E.tierCap = (G, k, t) => { const B = G && bOf(G, t); return Math.min(HX.TIER_MAX, 3 + Math.floor(B && B.tiers ? B.tiers[k] || 0 : 0)); };
  E.canTier = (t, G) => t.tier < E.tierCap(G, t.kind, t);
  E.canBranch = (t, G) => !t.br && t.tier >= 3 && Object.keys(T()[t.kind].br).length > 0;
  E.canUpgrade = (t, G) => !(G && G.mods.lowtier && t.tier >= 2) && (E.canTier(t, G) || E.canBranch(t, G));
  E.upgrade = function (G, t, br) {
    if (!E.canUpgrade(t, G)) return false;
    if (br ? !(typeof br === 'string' && E.canBranch(t, G) && T()[t.kind].br && Object.prototype.hasOwnProperty.call(T()[t.kind].br, br)) : !E.canTier(t, G)) return false;
    const cost = E.upgradeCost(G, t, br);
    if (G.coins < cost) return false;
    G.coins -= cost;
    t.inv += cost;
    if (br) t.br = br; else t.tier++;
    if (t.kind === 'needle' && t.br === 'hunter') t.target = 'strong';
    G.ev.push({ type: 'upgrade', x: t.x, y: t.y, tier: t.tier, br: br || null });
    return true;
  };
  E.sellValue = (t, G) => G && !G.running && G.w === 0 ? t.inv : Math.round(t.inv * Math.min(.95, .7 + (G ? G.B.sellBack : 0)));
  E.sell = function (G, t) {
    G.coins += E.sellValue(t, G);
    delete G.towers[t.key];
    towersV++;
    G.ev.push({ type: 'sell', x: t.x, y: t.y });
  };

  E.stat = function (G, t) {
    const base = t.br ? T()[t.kind].br[t.br] : T()[t.kind].tiers[Math.min(3, t.tier) - 1], B = bOf(G, t), k = t.kind;
    const s = Object.assign({}, base);
    if (t.tier > 3) { const m = Math.pow(HX.TIER_GAIN, t.tier - 3), me = Math.pow(HX.TIER_GAIN_ECO, t.tier - 3); s.dmg *= m; if (s.yield) s.yield *= me; if (s.cps) s.cps *= me; if (s.mine) s.mine *= me; if (k === 'stasis') { const x = t.tier - 3, q = HX.STASIS_TIER; s.range *= 1 + q.range * x; s.slow += q.slow * x; if (s.stun) s.stun *= 1 + q.stun * x; if (s.vuln) s.vuln += q.vuln * x; s.poison = HX.POISON.max + q.poison * x; } }
    s.dmg *= B.dmg[k];
    s.rate *= B.rate[k];
    s.range *= B.range[k];
    if (s.crit !== undefined) s.crit += B.crit;
    if (s.slow !== undefined) s.slow = Math.min(.6, s.slow + B.slow);
    if (s.splash) s.splash *= B.splash;
    if (s.yield) s.yield *= B.vault;
    const lv = (t.lvl || 1) - 1;
    if (s.mine) s.mine *= B.mine;
    if (s.cps) s.cps *= B.mine;
    const tl = G.tiles && G.tiles[t.key];
    if (tl) { const v = E.tileVal(tl); if (tl.k === 'dmg') s.dmg *= 1 + v; else if (tl.k === 'range') s.range *= 1 + v; else if (tl.k === 'rate') s.rate *= 1 + v; else if (tl.k === 'crit' && s.crit !== undefined) s.crit += v; else if (HX.TILES[tl.k] && HX.TILES[tl.k].mi !== undefined) { if (s.mine) s.mine *= 1 + v; if (s.cps) s.cps *= 1 + v; } }
    const cl = B.core[k] || 0;
    if (B.core.prime && s.dmg && (k === 'clamp' || HX.ATTACK_KINDS.includes(k))) s.dmg *= 1 + HX.PRIME.dmg * B.core.prime;
    if (cl) {
      if (k === 'pulse') { s.chain = (s.chain || 0) + Math.ceil(cl / 2); s.dmg *= 1 + .03 * cl; }
      else if (k === 'burst' && !s.nova) s.bomblets = (s.bomblets || 0) + cl;
      else if (k === 'stasis') s.vuln = Math.max(s.vuln || 0, .05 * cl);
      else if (k === 'needle') { s.crit += .03 * cl; s.dmg *= 1 + .06 * cl; }
    }
    if (lv) { if (s.cps) s.cps *= 1 + HX.XP.mine * lv; s.dmg *= 1 + HX.XP.dmg * lv; s.rate *= 1 + HX.XP.rate * lv; s.range *= 1 + HX.XP.range * lv; if (s.yield) s.yield *= 1 + HX.XP.yield * lv; if (s.mine) s.mine *= 1 + HX.XP.mine * lv; }
    return s;
  };

  const statC = new WeakMap(), nearC = new WeakMap();
  let towersV = 0;
  function statOf(G, t) {
    const B = bOf(G, t), tl = G.tiles && G.tiles[t.key];
    let c = statC.get(t);
    if (!c || c.tier !== t.tier || c.br !== t.br || c.lvl !== t.lvl || c.tl !== tl || c.B !== B) { c = { tier: t.tier, br: t.br, lvl: t.lvl, tl, B, s: E.stat(G, t) }; statC.set(t, c); }
    return c.s;
  }
  function nearOf(G, t) {
    let c = nearC.get(t);
    if (!c || c.v !== towersV || c.T !== G.towers) {
      c = { v: towersV, T: G.towers, list: [] };
      for (const k in G.towers) { const o = G.towers[k]; if (o !== t && (o.x - t.x) ** 2 + (o.y - t.y) ** 2 <= 6.25) c.list.push(o); }
      nearC.set(t, c);
    }
    return c.list;
  }
  E.sig = G => [G.rs, G.kills, Math.round(G.coins), Math.round(G.coins2 || 0), G.lives].join();
  E.rng = rng;

  E.xpWave = w => w <= HX.XP.w0 ? 1 : Math.pow(E.hpMul(w) / E.hpMul(HX.XP.w0), HX.XP.wp);
  E.need = l => HX.XP.base * Math.pow(HX.XP.growth, l - 1);
  E.maxLvl = (G, t) => Math.min(HX.XP.cap, Math.round(bOf(G, t).lvlMax[t.kind]));
  function gainXp(G, t, x, shared) {
    if (!t) return;
    const TB = bOf(G, t);
    if (!shared && TB.xpShare > 0) { const list = nearOf(G, t), q = x * TB.xpShare; for (let i = 0; i < list.length; i++) gainXp(G, list[i], q, true); }
    const max = E.maxLvl(G, t);
    if (t.lvl >= max) return;
    const xt = G.tiles && G.tiles[t.key];
    t.xp += x * TB.xp * (xt && xt.k === 'xp' ? 1 + E.tileVal(xt) : 1);
    while (t.lvl < max && t.xp >= E.need(t.lvl)) { t.xp -= E.need(t.lvl); t.lvl++; G.ev.push({ type: 'lvl', x: t.x, y: t.y, n: t.lvl }); }
    if (t.lvl >= max) t.xp = 0;
  }
  E.gainXp = gainXp;

  function waveList(G, w) {
    const def = G.def, list = [];
    const boss = def.boss && w % 10 === 0;
    let n = Math.round(7 + w * .85);
    if (boss) n = Math.round(n * .5);
    const share = def.sector >= 2 ? .6 : .7;
    if (def.mains) {
      for (let i = 0; i < n; i++) list.push(G.rnd() < share ? def.mains[Math.floor(G.rnd() * def.mains.length)] : def.mix[Math.floor(G.rnd() * def.mix.length)]);
      return { list, boss: boss ? def.bosses[(w / 10 - 1) % def.bosses.length] : null };
    }
    for (let i = 0; i < n; i++) list.push((G.rnd() < share || !def.mix.length) ? def.main : def.mix[Math.floor(G.rnd() * def.mix.length)]);
    return { list, boss: boss ? def.boss : null };
  }

  function startWave(G) {
    G.w++;
    G.timer = G.ranked ? HX.RANKED.gap : HX.WAVE_GAP;
    if (G.ranked) G.threat = G.ranked.ramp * (G.w - 1);
    if (G.endless && !G.ranked && G.w > 1 && (G.w - 1) % 10 === 0) {
      const m = G.w - 1, mi = G.def.minerals ? G.def.minerals[(m / 10 - 1) % G.def.minerals.length] : Math.max(0, G.def.sector - 1);
      G.loot.mineral[mi] += 2 + Math.floor(m / 10);
      if (m % 20 === 0) G.loot.keys[m % 100 === 0 ? 2 : m % 60 === 0 ? 1 : 0]++;
      G.runCredits += 30 * m;
      if (m % 50 === 0) { const ck = HX.ATTACK_KINDS[Math.floor(G.rnd() * 4)]; G.loot.cores[ck] = (G.loot.cores[ck] || 0) + 1; }
      G.ev.push({ type: 'milestone', w: m });
    }
    const { list, boss } = waveList(G, G.w);
    let t = G.time;
    const en = !G.def.tutorial && !G.ranked && G.w >= HX.ENERGY.from && G.rnd() < HX.ENERGY.chance ? Math.floor(G.rnd() * list.length) : -1;
    const np = G.L.paths.length;
    list.forEach((k, i) => { const q = { t, k, boss: false, w: G.w, en: i === en }; if (np > 1) q.p = i % np; G.queue.push(q); t += (HX.ENEMIES[k].gap || .8) / (np > 1 ? Math.sqrt(np) : 1); });
    if (boss) { const q = { t: G.time + 3, k: boss, boss: true, w: G.w }; if (np > 1) q.p = (G.w / 10) % np; G.queue.push(q); G.ev.push({ type: 'boss', k: boss }); }
    G.queue.sort((a, b) => a.t - b.t);
    for (const key in G.towers) {
      const tw = G.towers[key];
      if (tw.kind !== 'vault' || G.w === 1) continue;
      const y = Math.round(E.stat(G, tw).yield);
      if (G.coop && (tw.o | 0) !== (G.pl | 0)) G.coins2 += y; else G.coins += y;
      tw.earned += y;
      gainXp(G, tw, 12);
      G.ev.push({ type: 'vault', x: tw.x, y: tw.y, n: Math.round(y) });
    }
    G.ev.push({ type: 'wave', w: G.w });
  }

  E.canCall = G => !G.running || (G.time - G.lastCall >= HX.CALL_GAP && !G.queue.some(q => !q.boss));
  E.callNext = function (G) {
    if (G.over) return 0;
    if (!G.running) { G.running = true; G.lastCall = G.time; startWave(G); return 0; }
    if (G.w >= G.maxW) return 0;
    if (!E.canCall(G)) return 0;
    G.lastCall = G.time;
    startWave(G);
    return 0;
  };

  function spawn(G, k, boss, w, d = 0, child = false, hpOverride = null, path = 0) {
    const base = boss ? HX.BOSSES[k] : HX.ENEMIES[k];
    const hp = hpOverride || base.hp * (boss ? Math.pow(E.hpMul(w), .85) : E.hpMul(w)) * E.diff(G, w) * HX.threatHp(G.threat);
    const e = {
      id: ++G.uid, k, boss, child, hp, max: hp, spd: base.spd * (G.mods.overdrive ? 1.25 : 1), armor: (base.armor || 0) * (1 + w * .02) * Math.sqrt(G.mul), d, w,
      xpv: (base.coin || 4) * (child ? .3 : 1) * E.xpWave(w), slow: 0, slowT: 0, haltT: 0, vuln: 0, vulnT: 0, mark: 0, markT: 0, fly: !!base.fly, shield: 0, shieldMax: 0, shieldT: 0, abT: 0, phaseT: 0, x: 0, y: 0, ang: 0, hitT: 0
    };
    if (path) e.p = path;
    if (base.shield) { e.shieldMax = hp * base.shield; e.shield = e.shieldMax; }
    const p = E.at(G, d, e.p); e.x = p[0]; e.y = p[1]; e.ang = p[2];
    G.enemies.push(e);
    return e;
  }

  const POISON = { trueDmg: true, quiet: true }, HIT = {};
  function damage(G, e, amt, t, opt = HIT) {
    if (e.dead || amt <= 0) return;
    amt *= 1 + (e.vulnT > 0 ? e.vuln : 0) + (e.markT > 0 ? e.mark : 0);
    if (e.boss) amt *= bOf(G, t).bossDmg;
    if (!opt.trueDmg) amt = Math.max(amt * .2, amt - e.armor);
    if (e.shield > 0) { const ab = Math.min(e.shield, amt); e.shield -= ab; amt -= ab; e.shieldT = 0; }
    const real = Math.min(amt, Math.max(0, e.hp));
    e.hp -= amt;
    if (!opt.quiet) e.hitT = .12;
    const dk = t ? t.kind : 'ability';
    G.dmgBy[dk] = (G.dmgBy[dk] || 0) + real;
    if (G.coop && t) G.dmgO[t.o | 0] += real;
    if (e.boss) G.dmgBoss[dk] = (G.dmgBoss[dk] || 0) + real;
    if (t) { t.dmg += amt; gainXp(G, t, real / e.max * e.xpv); if (G.harvestReady) { G.harvestReady = false; G.harvestT = E.harvestDur(G); G.harvestNext = G.time + E.harvestT0(G); G.ev.push({ type: 'cast', k: 'harvest' }); } }
    if (e.hp <= 0) kill(G, e, t);
  }
  E.damage = damage;

  function roll(G, list, m, top = 1) {
    const r = G.rnd();
    for (let i = list.length - 1; i >= 0; i--) if (r < list[i].chance * m * (i === 2 ? top : 1)) return i;
    return -1;
  }
  function kill(G, e, t) {
    e.dead = true;
    G.kills++;
    if (t) { t.kills++; if (t.kind !== 'stasis') G.usage[t.kind] = (G.usage[t.kind] || 0) + 1; }
    if (e.en) G.enKills++;
    if (e.el) {
      G.elKills = (G.elKills || 0) + 1;
      if (G.rnd() < HX.ELITE.drop * (G.B.radiant || 1)) { const bag = G.loot.dust[e.k] || (G.loot.dust[e.k] = [0, 0, 0]); bag[2]++; G.ev.push({ type: 'drop', k: e.k, rar: 2, x: e.x, y: e.y }); }
    }
    if (e.en) {
      const [lo, hi] = HX.ENERGY.credits, cr = Math.round((lo + G.rnd() * (hi - lo)) * G.B.enCredits);
      G.enCredits += cr; G.ev.push({ type: 'credit', n: cr, x: e.x, y: e.y });
      if (G.rnd() < HX.ENERGY.key) { const r = G.rnd(), rar = r < HX.ENERGY.epic + .0004 * e.w ? 2 : r < HX.ENERGY.rare + .0015 * e.w ? 1 : 0; G.loot.keys[rar]++; G.ev.push({ type: 'drop', key: rar, x: e.x, y: e.y }); }
    }
    const base = e.boss ? HX.BOSSES[e.k] : HX.ENEMIES[e.k];
    const coin = e.child ? Math.max(1, Math.round(base.coin * .3)) : base.coin;
    const gt = t && G.tiles && G.tiles[t.key];
    if (G.coop) { const kc = coin * (1 + .02 * e.w) * HX.COOP.coin * (G.harvestT > 0 ? 2 : 1); G.coins += Math.round(kc * G.B.killCoins); G.coins2 += Math.round(kc * G.B2.killCoins); }
    else G.coins += Math.round(coin * (1 + .02 * e.w) * G.B.killCoins * (G.harvestT > 0 ? 2 : 1) * (gt && gt.k === 'gold' ? 1 + E.tileVal(gt) : 1));
    const cr = coin * HX.LOOT.killCredits * (1 + .015 * e.w);
    G.runCredits += cr;
    if (e.boss && !e.child) G.ev.push({ type: 'credit', x: e.x, y: e.y, n: Math.round(cr) });
    const m = G.B.drop * HX.threatDrop(G.threat) * G.boost.loot * G.modLoot * (1 + .01 * e.w) * (e.child ? .5 : 1) * (G.def.tutorial ? .5 : 1);
    if (e.boss && !e.child) {
      G.bossKills++;
      if (G.rnd() < HX.CORES.chance * Math.sqrt(m)) { const ck = HX.ATTACK_KINDS[Math.floor(G.rnd() * 4)]; G.loot.cores[ck] = (G.loot.cores[ck] || 0) + 1; G.ev.push({ type: 'core', k: ck, x: e.x, y: e.y }); }
      if (G.rnd() < Math.min(1, HX.LOOT.relic * m * (G.B.relicDrop || 1))) {
        G.loot.relics[e.k] = (G.loot.relics[e.k] || 0) + 1;
        G.ev.push({ type: 'drop', relic: e.k, x: e.x, y: e.y });
      }
    }
    if (!G.ranked && !G.def.tutorial && G.rnd() < (e.boss && !e.child ? .05 : HX.TILE_DROP) * m) {
      const q = G.rnd() / (1 + e.w / 200);
      let rr = 0, acc = 1;
      for (let i = HX.TILE_RAR.length - 1; i > 0; i--) { if (q < HX.TILE_RAR[i].w * (1 + e.w / 60)) { rr = i; break; } }
      const tk = HX.tilePick(G.rnd, G.def.sector);
      G.loot.tiles.push({ k: tk, r: rr });
      G.ev.push({ type: 'drop', tile: tk, tr: rr, x: e.x, y: e.y });
    }
    const rolls = e.boss && !e.child ? HX.LOOT.bossRolls : 1;
    for (let n = 0; n < rolls; n++) {
      const ir = roll(G, HX.INGOTS, m);
      if (ir >= 0) { G.loot.ingot[ir]++; G.ev.push({ type: 'drop', ingot: ir, x: e.x, y: e.y }); }
      if (G.def.sector >= 1) {
        const mi = G.def.minerals ? G.def.minerals[Math.floor(G.rnd() * G.def.minerals.length)] : G.def.sector - 1;
        if (G.rnd() < HX.MINERALS[mi].chance * m * Math.max(G.boost.mineral || 1, G.surge && G.surge.min === mi ? G.surge.mm : 1)) { G.loot.mineral[mi]++; G.ev.push({ type: 'drop', mineral: mi, x: e.x, y: e.y }); }
      }
      if (G.voidOn && G.rnd() < HX.VOID.chance * m * (1 + e.w / 40)) { G.loot.void++; G.ev.push({ type: 'drop', void: 1, x: e.x, y: e.y }); }
    }
    if (!e.boss) {
      const rar = roll(G, HX.RARITY, m * Math.max(G.boost.dust || 1, G.surge && G.surge.dust === e.k ? G.surge.dm : 1), G.B.radiant || 1);
      if (rar >= 0) {
        const bag = G.loot.dust[e.k] || (G.loot.dust[e.k] = [0, 0, 0]);
        bag[rar]++;
        G.ev.push({ type: 'drop', k: e.k, rar, x: e.x, y: e.y });
      }
    }
    if (!e.child && base.split) for (const o of [-.18, .18]) spawn(G, e.k, false, e.w, Math.max(0, e.d + o), true, e.max * .4, e.p);
    if (!e.child && base.fission) for (const o of [-.25, .25]) spawn(G, e.k, true, e.w, Math.max(0, e.d + o), true, e.max * .35, e.p);
    G.ev.push({ type: 'kill', x: e.x, y: e.y, boss: e.boss, k: e.k });
  }

  function inRange(t, e, r) { return (e.x - t.x) ** 2 + (e.y - t.y) ** 2 <= r * r; }
  function canHit(kind, e) { return !(e.fly && !T()[kind].air) && e.phaseT <= 0; }

  function pickTarget(G, t, s) {
    let best = null, bv = -Infinity;
    const mode = t.target, r2 = s.range * s.range, air = T()[t.kind].air;
    for (const e of G.enemies) {
      if (e.dead || e.phaseT > 0 || (e.fly && !air) || !((e.x - t.x) ** 2 + (e.y - t.y) ** 2 <= r2)) continue;
      const v = mode === 'first' ? -E.left(G, e) : mode === 'last' ? E.left(G, e) : mode === 'strong' ? e.hp : mode === 'weak' ? -e.hp : -((e.x - t.x) ** 2 + (e.y - t.y) ** 2);
      if (v > bv) { bv = v; best = e; }
    }
    return best;
  }

  function fire(G, t, s, e) {
    const B = bOf(G, t);
    t.fireT = .12;
    if (t.kind === 'pulse') {
      G.proj.push({ kind: 'bolt', x: t.x, y: t.y, tgt: e, tx: e.x, ty: e.y, spd: 14, dmg: s.dmg, chain: s.chain || 0, hit: [e.id], t, color: T().pulse.color });
      G.ev.push({ type: 'shot', kind: 'pulse' });
    } else if (t.kind === 'burst') {
      const lead = Math.min(.9, Math.hypot(e.x - t.x, e.y - t.y) / 7 * e.spd * (e.slowT > 0 ? 1 - e.slow : 1));
      const p = E.at(G, e.d + lead, e.p);
      G.proj.push({ kind: 'shell', x: t.x, y: t.y, tx: p[0], ty: p[1], spd: 7, dmg: s.dmg, splash: s.splash, bomblets: s.bomblets || 0, t });
      G.ev.push({ type: 'shot', kind: 'burst' });
    } else if (t.kind === 'needle') {
      const crit = G.rnd() < s.crit;
      const dmg = s.dmg * (crit ? 2 * B.critDmg : 1);
      if (s.pierce) {
        const a = Math.atan2(e.y - t.y, e.x - t.x), ux = Math.cos(a), uy = Math.sin(a);
        for (const o of G.enemies) {
          if (o.dead || !canHit('needle', o)) continue;
          const dx = o.x - t.x, dy = o.y - t.y, along = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux);
          if (along > 0 && along <= s.range && perp < .38) damage(G, o, dmg, t);
        }
        G.fx.push({ type: 'beam', x: t.x, y: t.y, x2: t.x + ux * s.range, y2: t.y + uy * s.range, t: 0, life: .25, color: T().needle.color, crit });
      } else {
        if (s.mark) { e.mark = s.mark; e.markT = 4; }
        damage(G, e, dmg, t);
        G.fx.push({ type: 'beam', x: t.x, y: t.y, x2: e.x, y2: e.y, t: 0, life: .22, color: T().needle.color, crit });
      }
      G.ev.push({ type: 'shot', kind: 'needle', crit });
    }
  }

  function makeElite(G, e) {
    const D = HX.ELITE;
    e.el = D.kinds[Math.floor(G.rnd() * D.kinds.length)];
    e.hp *= D.hp; e.max = e.hp; e.xpv *= D.hp;
    if (e.el === 'ward') { e.shieldMax = e.max * D.shield; e.shield = e.shieldMax; }
    G.ev.push({ type: 'elite', x: e.x, y: e.y, k: e.el });
  }
  function clampStep(G, t, s, dt) {
    const D = HX.CLAMP, grip = t.grip || (t.grip = []);
    for (let i = grip.length - 1; i >= 0; i--) {
      const g = grip[i], e = G.enemies.find(o => o.id === g.id);
      if (!e || e.dead) { grip.splice(i, 1); continue; }
      g.t += dt;
      e.gripT = Math.max(e.gripT || 0, dt * 1.5);
      const parts = s.crush || D.crush;
      while (g.n < parts.length && g.t >= g.d * (g.n + 1) / parts.length - 1e-6 && !e.dead) {
        damage(G, e, s.dmg * parts[g.n], t);
        g.n++;
        t.fireT = .12;
        G.fx.push({ type: 'crush', x: e.x, y: e.y, t: 0, life: .3, color: T().clamp.color });
        G.ev.push({ type: 'crush' });
      }
      if (e.dead || g.n >= parts.length) grip.splice(i, 1);
    }
    if (t.cd <= 0) {
      const mode = t.target, val = e => mode === 'first' ? -E.left(G, e) : mode === 'last' ? E.left(G, e) : mode === 'strong' ? e.hp : mode === 'weak' ? -e.hp : -((e.x - t.x) ** 2 + (e.y - t.y) ** 2);
      const list = G.enemies.filter(e => !e.dead && (!e.boss || s.boss) && canHit('clamp', e) && !(e.gripT > 0) && !(e.gripNext > G.time) && inRange(t, e, s.range)).map(e => [val(e), e]).sort((a, b) => b[0] - a[0]).slice(0, Math.max(0, (s.arms || 1) - grip.length));
      for (const [, e] of list) {
        const d = Math.min(s.hold * (e.boss ? .5 : 1), D.max / s.rate);
        grip.push({ id: e.id, t: 0, d, n: 0 });
        e.gripT = d; e.gripNext = G.time + d + D.again;
      }
      if (list.length) { t.cd = 1 / s.rate; G.ev.push({ type: 'shot', kind: 'clamp' }); }
    }
    const h = grip.length && G.enemies.find(o => o.id === grip[0].id);
    if (h) t.ang = Math.atan2(h.y - t.y, h.x - t.x);
  }

  function explode(G, x, y, r, dmg, t, all) {
    for (const e of G.enemies) if (!e.dead && (all || !e.fly) && (e.x - x) ** 2 + (e.y - y) ** 2 <= r * r) damage(G, e, dmg, t);
    G.fx.push({ type: 'boom', x, y, r, t: 0, life: all ? .45 : .35, color: all ? '#ffb02e' : T().burst.color });
    G.ev.push({ type: 'boom' });
  }

  E.apply = function (G, a) {
    if (G.coop) {
      const who = a[6] === 1 ? 1 : 0, was = G.pl | 0, tw = typeof a[2] === 'string' && Object.prototype.hasOwnProperty.call(G.towers, a[2]) ? G.towers[a[2]] : null;
      if (tw && (tw.o | 0) !== who && ['u', 's', 't'].includes(a[1])) return false;
      E.persp(G, who);
      try { return E.applyOne(G, a); } finally { E.persp(G, was); }
    }
    return E.applyOne(G, a);
  };
  E.applyOne = function (G, a) {
    const [, type, p1, p2, p3, p4] = a, t = typeof p1 === 'string' && Object.prototype.hasOwnProperty.call(G.towers, p1) ? G.towers[p1] : null;
    if (type === 'b') return E.build(G, p1, p2, p3);
    if (type === 'u') return t ? E.upgrade(G, t, p2 || null) : false;
    if (type === 's') { if (!t) return false; E.sell(G, t); return true; }
    if (type === 't') { if (!t || !['first', 'last', 'strong', 'weak', 'close'].includes(p2)) return false; t.target = p2; return true; }
    if (type === 'c') return typeof p1 === 'string' && Object.prototype.hasOwnProperty.call(HX.ABILITIES, p1) ? E.cast(G, p1, +p2 || 0, +p3 || 0) : false;
    if (type === 'n') { E.callNext(G); return true; }
    if (type === 'T') {
      const i = G.tileInv.findIndex(x => x.id === p1), c = p2 | 0, r = p3 | 0, key = `${c},${r}`;
      if (i < 0 || E.tilesLeft(G) <= 0 || c < 0 || r < 0 || c >= E.cols(G.def) || r >= E.rows(G.def) || G.L.road.has(key) || G.tiles[key] || G.towers[key]) return false;
      const tl = G.tileInv.splice(i, 1)[0];
      G.tiles[key] = { k: tl.k, r: tl.r, id: tl.id };
      if (G.coop) G.tiles[key].o = G.pl | 0;
      E.tileDeposit(G, key, tl.k);
      G.tileUsed.push(tl.id);
      return true;
    }
    if (type === 'a') { G.autoCall = !!p1; return true; }
    return false;
  };
  E.abilityReady = (G, k) => !G.mods.silence && G.abil[k] <= 0 && !G.over && !(HX.ABILITIES[k] && HX.ABILITIES[k].passive);
  E.harvestCd = G => { const A = HX.ABILITIES.harvest; return Math.max(A.minCd, A.cd * G.B.abilCd); };
  E.harvestT0 = G => E.harvestCd(G) + E.harvestDur(G);
  E.harvestDur = G => { const A = HX.ABILITIES.harvest; return Math.min(A.maxDur, A.dur + G.B.harvestDur); };
  E.cast = function (G, k, x, y) {
    if (!E.abilityReady(G, k)) return false;
    const A = HX.ABILITIES[k], B = G.B;
    G.abil[k] = A.cd * B.abilCd;
    if (k === 'barrage') {
      const dmg = A.dmg * E.hpMul(Math.max(1, G.w)) * E.diff(G, Math.max(1, G.w)) * B.barrageDmg;
      for (let i = 0; i < 3; i++) G.strikes.push({ t: G.time + .35 + i * .3, x: x + (G.rnd() - .5) * .8, y: y + (G.rnd() - .5) * .8, r: A.radius, dmg });
      G.fx.push({ type: 'target', x, y, r: A.radius + .4, t: 0, life: 1.3, color: T().burst.color });
    } else if (k === 'halt') {
      const dur = A.dur + B.haltDur;
      for (const e of G.enemies) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 <= A.radius * A.radius) e.haltT = e.boss ? dur * .5 : dur;
      G.fx.push({ type: 'halt', x, y, r: A.radius, t: 0, life: dur, color: T().stasis.color });
    } else if (k === 'harvest') {
      G.harvestT = A.dur + B.harvestDur;
    }
    G.ev.push({ type: 'cast', k });
    return true;
  };

  E.update = function (G, dt) {
    if (G.over) return;
    G.step++;
    G.time += dt;
    if (G.running && G.w < G.maxW) { G.timer -= dt; if (G.timer <= 0) startWave(G); }
    while (G.queue.length && G.queue[0].t <= G.time) { const q = G.queue.shift(), e = spawn(G, q.k, q.boss, q.w, 0, false, null, q.p); if (q.en) { e.en = true; e.hp *= HX.ENERGY.hp; e.max = e.hp; e.xpv *= 2; G.ev.push({ type: 'energy', x: e.x, y: e.y }); } else if (G.mods.elite && !q.boss && q.w >= HX.ELITE.from && G.rnd() < HX.ELITE.chance) makeElite(G, e); }
    for (const k in G.abil) if (G.abil[k] > 0) G.abil[k] = Math.max(0, G.abil[k] - dt);
    if (G.harvestT > 0) G.harvestT -= dt;
    if (G.running && !G.mods.silence && !G.def.tutorial) {
      if (!G.harvestNext) G.harvestNext = G.time + E.harvestCd(G);
      if (!G.harvestReady && G.harvestT <= 0 && G.time >= G.harvestNext) G.harvestReady = true;
    }
    for (let i = G.strikes.length - 1; i >= 0; i--) {
      const s = G.strikes[i];
      if (s.t <= G.time) { explode(G, s.x, s.y, s.r, s.dmg, null, true); G.strikes.splice(i, 1); }
    }

    for (const e of G.enemies) {
      if (e.dead) continue;
      if (e.slowT > 0) e.slowT -= dt;
      if (e.haltT > 0) e.haltT -= dt;
      if (e.gripT > 0) e.gripT -= dt;
      if (e.vulnT > 0) e.vulnT -= dt;
      if (e.markT > 0) e.markT -= dt;
      if (e.phaseT > 0) e.phaseT -= dt;
      if (e.hitT > 0) e.hitT -= dt;
      if (e.psT > 0) { e.psT -= dt; damage(G, e, e.psD * dt, G.towers[e.psBy] || null, POISON); if (e.dead) continue; }
      const base = e.boss ? HX.BOSSES[e.k] : HX.ENEMIES[e.k];
      if (e.boss && !e.child) {
        if (base.spawn) { e.abT += dt; if (e.abT >= base.spawn[2]) { e.abT = 0; for (let i = 0; i < base.spawn[1]; i++) spawn(G, base.spawn[0], false, e.w, Math.max(0, e.d - .2 - i * .25), true, HX.ENEMIES[base.spawn[0]].hp * E.hpMul(e.w, null, e.p) * E.diff(G, e.w) * .6); } }
        if (base.phase) { e.abT += dt; if (e.abT >= 5.5) { e.abT = 0; e.phaseT = .9; e.d += .5; G.fx.push({ type: 'phase', x: e.x, y: e.y, t: 0, life: .5, color: base.color }); } }
      }
      if (e.shieldMax > 0) { e.shieldT += dt; if (e.shieldT > 3) e.shield = Math.min(e.shieldMax, e.shield + e.shieldMax * .2 * dt); }
      const f = e.haltT > 0 || e.gripT > 0 ? 0 : (1 - (e.slowT > 0 ? e.slow : 0)) * (e.el === 'rage' ? 1 + HX.ELITE.rage * (1 - e.hp / e.max) : 1);
      e.d += e.spd * f * dt;
      if (E.left(G, e) <= 0) {
        e.dead = true;
        e.escaped = true;
        if (e.boss && !e.child) G.bossLeak = true;
        const loss = e.boss ? 10 : (base.dmg || 1);
        G.lives = Math.max(0, G.lives - loss);
        G.ev.push({ type: 'leak', n: loss });
        if (G.lives <= 0) { G.over = 'lose'; G.ev.push({ type: 'lose' }); }
        continue;
      }
      const p = E.at(G, e.d, e.p); e.x = p[0]; e.y = p[1]; e.ang = p[2];
      if (base.heal) for (const o of G.enemies) if (o.hp < o.max && o !== e && !o.dead && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < 1.69) o.hp = Math.min(o.max, o.hp + o.max * base.heal * (o.boss ? .3 : 1) * dt);
    }

    for (const key in G.towers) {
      const t = G.towers[key];
      if (t.kind === 'vault') continue;
      const s = statOf(G, t);
      if (t.kind === 'extractor') {
        if (!G.running) continue;
        const v = dt * s.cps * HX.SECTORS[G.def.sector].reward * HX.EXTRACT[G.def.sector];
        G.vaultCredits += v; G.exCredits += v; t.earned += v; t.mt += v;
        if (t.mt >= 5) { t.mt -= 5; gainXp(G, t, 6); G.ev.push({ type: 'credit', x: t.x, y: t.y - .3, n: 5 }); }
        continue;
      }
      if (t.kind === 'miner') {
        if (!G.running) continue;
        const mi = G.depMin && G.depMin[t.key] !== undefined ? G.depMin[t.key] : Math.max(0, G.def.sector - 1);
        t.mt += dt * s.mine * (HX.MINE_SECTOR[G.def.sector] || 1) * G.boost.loot * Math.max(G.boost.mineral || 1, G.surge && G.surge.min === mi ? G.surge.mm : 1);
        if (t.mt >= 1) {
          t.mt -= 1;
          G.loot.mineral[mi]++; t.earned++; G.mined++;
          if (t.tier >= HX.MINE_RADIANT.tier && G.def.main && G.rnd() < HX.MINE_RADIANT.chance * (G.B.radiant || 1)) { const bag = G.loot.dust[G.def.main] || (G.loot.dust[G.def.main] = [0, 0, 0]); bag[2]++; G.radMined = (G.radMined || 0) + 1; G.ev.push({ type: 'drop', k: G.def.main, rar: 2, x: t.x, y: t.y - .3 }); }
          gainXp(G, t, 8);
          G.ev.push({ type: 'drop', mineral: mi, x: t.x, y: t.y - .3 });
        }
        continue;
      }
      t.cd -= dt;
      if (t.fireT > 0) t.fireT -= dt;
      if (t.kind === 'stasis') {
        t.tick -= dt;
        if (t.tick > 0) continue;
        t.tick = .2;
        let any = false;
        const r2 = s.range * s.range;
        for (const e of G.enemies) {
          if (e.dead || e.phaseT > 0 || (e.x - t.x) ** 2 + (e.y - t.y) ** 2 > r2) continue;
          any = true;
          if (!e.sl) { e.sl = 1; G.usage.stasis = (G.usage.stasis || 0) + 1; }
          if (e.el !== 'free') {
            e.slow = Math.max(e.slowT > 0 ? e.slow : 0, e.boss ? s.slow * .5 : s.slow);
            e.slowT = .5 * bOf(G, t).slowDur;
          }
          if (s.stun && e.el !== 'free' && !(e.stunNext > G.time)) { e.stunNext = G.time + HX.STUN_CD; e.haltT = Math.max(e.haltT, s.stun * bOf(G, t).slowDur * (e.boss ? .3 : 1)); }
          if (s.vuln) { e.vuln = s.vuln; e.vulnT = .6; }
          if (!e.psd) { e.psd = true; const f = Math.min(s.poison || HX.POISON.max, s.dmg / 100) * (e.boss ? HX.POISON.boss : 1); e.psT = HX.POISON.dur; e.psD = e.max * f / HX.POISON.dur; e.psBy = t.key; }
          gainXp(G, t, .02 * e.xpv);
        }
        t.active = any;
        if (any && t.cd <= 0) { t.cd = 1 / s.rate; G.fx.push({ type: 'ring', x: t.x, y: t.y, r: s.range, t: 0, life: .6, color: T().stasis.color }); G.ev.push({ type: 'shot', kind: 'stasis' }); }
        continue;
      }
      if (t.kind === 'clamp') { clampStep(G, t, s, dt); continue; }
      if (s.nova) {
        if (t.cd <= 0) {
          let any = false;
          for (const e of G.enemies) if (!e.dead && !e.fly && e.phaseT <= 0 && inRange(t, e, s.range)) { any = true; damage(G, e, s.dmg, t); }
          if (any) { t.cd = 1 / s.rate; t.fireT = .2; G.fx.push({ type: 'ring', x: t.x, y: t.y, r: s.range, t: 0, life: .4, color: T().burst.color, thick: true }); G.ev.push({ type: 'boom', nova: true }); }
        }
        continue;
      }
      if (t.cd > 0 && (G.step + t.c) % 6) continue;
      const e = pickTarget(G, t, s);
      if (e) {
        t.ang = Math.atan2(e.y - t.y, e.x - t.x);
        if (t.cd <= 0) { fire(G, t, s, e); t.cd = 1 / s.rate; }
      }
    }

    if (G.running) {
      G.pxT = (G.pxT || 0) + dt;
      if (G.pxT >= 1) { G.pxT -= 1; for (const k in G.towers) { const t = G.towers[k]; gainXp(G, t, E.need(t.lvl) * HX.XP.passive, true); } }
    }
    for (let i = G.proj.length - 1; i >= 0; i--) {
      const p = G.proj[i];
      if (p.kind === 'bolt') {
        if (p.tgt && !p.tgt.dead) { p.tx = p.tgt.x; p.ty = p.tgt.y; }
        const dx = p.tx - p.x, dy = p.ty - p.y, dist = Math.hypot(dx, dy), step = p.spd * dt;
        if (dist <= step + .05) {
          if (p.tgt && !p.tgt.dead) damage(G, p.tgt, p.dmg, p.t);
          if (p.chain > 0) {
            let nb = null, nd = 2.6;
            for (const o of G.enemies) { if (o.dead || p.hit.includes(o.id) || !canHit('pulse', o)) continue; const d2 = (o.x - p.tx) ** 2 + (o.y - p.ty) ** 2; if (d2 < nd) { nd = d2; nb = o; } }
            if (nb) G.proj.push({ kind: 'bolt', x: p.tx, y: p.ty, tgt: nb, tx: nb.x, ty: nb.y, spd: 16, dmg: p.dmg * .7, chain: p.chain - 1, hit: [...p.hit, nb.id], t: p.t, color: p.color });
          }
          G.proj.splice(i, 1);
        } else { p.x += dx / dist * step; p.y += dy / dist * step; }
      } else {
        const dx = p.tx - p.x, dy = p.ty - p.y, dist = Math.hypot(dx, dy), step = p.spd * dt;
        if (dist <= step) {
          if (p.kind === 'shell') {
            explode(G, p.tx, p.ty, p.splash, p.dmg, p.t);
            for (let b = 0; b < p.bomblets; b++) { const a = b / p.bomblets * Math.PI * 2 + G.rnd(); G.proj.push({ kind: 'bomb', x: p.tx, y: p.ty, tx: p.tx + Math.cos(a) * .75, ty: p.ty + Math.sin(a) * .75, spd: 3, dmg: p.dmg * .4, t: p.t }); }
          } else explode(G, p.tx, p.ty, .6, p.dmg, p.t);
          G.proj.splice(i, 1);
        } else { p.x += dx / dist * step; p.y += dy / dist * step; }
      }
    }

    for (let i = G.fx.length - 1; i >= 0; i--) { G.fx[i].t += dt; if (G.fx[i].t >= G.fx[i].life) G.fx.splice(i, 1); }
    if (G.enemies.some(e => e.dead)) G.enemies = G.enemies.filter(e => !e.dead);
    if (G.autoCall && G.running && G.w > 0 && G.w < G.maxW && !G.queue.length && !G.enemies.length && G.timer < HX.WAVE_GAP - .5) E.callNext(G);
    if (!G.over && G.w >= G.maxW && !G.queue.length && !G.enemies.length) { G.over = 'win'; G.ev.push({ type: 'win' }); }
  };

  E.objectives = function (G) {
    const win = G.over === 'win';
    return [win, win && G.maxLives - G.lives <= 5, win && !G.bossLeak && G.bossKills >= G.bossTotal];
  };
  E.stars = G => E.objectives(G).filter(Boolean).length;

  HX.Engine = E;
})();
