var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const M = {};
  const KEY = 'hexline.save';
  const mem = {};
  const store = {
    get: k => { try { return globalThis.localStorage ? localStorage.getItem(k) : mem[k] || null; } catch (e) { return mem[k] || null; } },
    set: (k, v) => { try { if (globalThis.localStorage) localStorage.setItem(k, v); else mem[k] = v; } catch (e) { mem[k] = v; } }
  };
  const RK = ['c', 'r', 'v'];

  M.OPT = { glow: true, pops: true, effects: 'full', res: 1, fps: 60, hp: 'hurt', motion: true, autoCall: false, keepSpeed: true, bg: true };
  M.fresh = () => ({ v: 4, lang: null, sound: true, opt: Object.assign({}, M.OPT), levels: {}, credits: 0, dust: {}, ingot: [0, 0, 0], mineral: [0, 0, 0, 0, 0], void: 0, relics: {}, star: {}, lab: {}, stats: { kills: 0, runs: 0, wins: 0 }, seen: {}, mods: {}, speed: 1 });
  M.load = function () {
    let s = null;
    try { s = JSON.parse(store.get(KEY)); } catch (e) { s = null; }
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
    s.v = 4;
    return s;
  };
  M.save = s => store.set(KEY, JSON.stringify(s));

  M.rec = (s, id) => s.levels[id] || { obj: [false, false, false], stars: 0, best: 0, endless: 0 };
  M.totalStars = s => HX.LEVELS.filter(L => !L.tutorial).reduce((a, L) => a + M.rec(s, L.id).stars, 0);
  M.sectorStars = (s, sec) => HX.LEVELS.filter(L => L.sector === sec).reduce((a, L) => a + M.rec(s, L.id).stars, 0);
  M.spentStars = s => HX.STAR_TREE.filter(n => s.star[n.id]).reduce((a, n) => a + n.cost, 0);
  M.freeStars = s => M.totalStars(s) - M.spentStars(s);
  M.cleared = (s, L) => L.tutorial ? !!M.rec(s, L.id).done : !!M.rec(s, L.id).obj[0];
  M.unlocked = function (s, i) {
    const L = HX.LEVELS[i], prev = HX.LEVELS[i - 1];
    if (L.tutorial) return i === 0 || M.cleared(s, prev);
    if (L.id === '1-1') return true;
    return !!prev && !prev.tutorial && M.cleared(s, prev);
  };
  M.sectorDone = (s, sec) => HX.LEVELS.filter(L => L.sector === sec).every(L => M.rec(s, L.id).stars === 3);
  M.boostFor = function (s, L) {
    if (!L || L.tutorial || !M.sectorDone(s, L.sector)) return null;
    const ms = HX.BOOST.hours * 3600000, slot = Math.floor(Date.now() / ms);
    const lv = HX.LEVELS.filter(x => x.sector === L.sector);
    if (lv[(slot + L.sector * 7) % lv.length] !== L) return null;
    const B = M.buffs(s);
    return { credits: Math.min(HX.BOOST.maxCredits, HX.BOOST.credits + B.boostCredits), loot: Math.min(HX.BOOST.maxLoot, HX.BOOST.loot + B.boostLoot), until: (slot + 1) * ms };
  };
  M.voidOpen = s => HX.LEVELS.filter(L => !L.tutorial).every(L => M.rec(s, L.id).stars === 3);
  M.modsOpen = (s, id) => M.rec(s, id).stars === 3;

  M.lvl = (s, n) => n.root ? 1 : (s.lab[n.id] === true ? 1 : (s.lab[n.id] || 0));
  M.labCap = n => typeof n.inf === 'number' ? n.inf : n.inf ? Infinity : 1;

  M.buffs = function (s) {
    const B = HX.Engine.defaultBuffs();
    const add = (t, k, v) => {
      if (B[t] !== null && typeof B[t] === 'object') { if (k === 'all' || !k) { for (const q in B[t]) B[t][q] += v; } else if (B[t][k] !== undefined) B[t][k] += v; }
      else if (t in B) B[t] += v;
    };
    for (const n of HX.STAR_TREE) if (s.star[n.id]) for (const [t, k, v] of n.eff) add(t, k, v);
    for (const n of HX.LAB_TREE) { const l = M.lvl(s, n); if (l && !n.root) for (const [t, k, v] of n.eff) add(t, k, v * l); }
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
    if (l >= M.labCap(n)) return 'owned';
    return l >= 1 ? 'owned open' : 'open';
  };

  M.nodeCost = function (s, n) {
    const L = M.lvl(s, n);
    if (!n.inf || L === 0) return n.cost;
    const f = Math.pow(1.32, L), g = 1 + L * .35;
    const c = {
      credits: Math.round(n.cost.credits * f / 10) * 10,
      dust: n.cost.dust.map(([k, r, q]) => [k, r, Math.ceil(q * g)]),
      ingot: n.cost.ingot.map(([k, q]) => [k, Math.ceil(q * g)]),
      mineral: n.cost.mineral.map(([k, q]) => [k, Math.ceil(q * g)]),
      relic: n.cost.relic, void: 0
    };
    if (L >= HX.LAB_CAP) c.void = (L - HX.LAB_CAP + 1) * 3;
    return c;
  };
  M.missing = function (s, tree, n) {
    if (tree === 'star') return M.freeStars(s) >= n.cost ? [] : [['star', n.cost - M.freeStars(s)]];
    const c = M.nodeCost(s, n), out = [];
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

  M.finish = function (s, G) {
    const L = G.def, rec = s.levels[L.id] || (s.levels[L.id] = { obj: [false, false, false], stars: 0, best: 0, endless: 0 });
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
    const secF = HX.SECTORS[L.sector].reward;
    let base = (waves * 6 + G.runCredits) * secF;
    if (win && !G.endless) base += 150 * newStars * secF + (first ? 250 * secF : 0);
    const credits = Math.round((base * M.creditMult(s, G.mods) + G.vaultCredits * M.buffs(s).credits) * G.boost.credits);
    s.credits += credits;
    for (const k in G.loot.dust) { const bag = s.dust[k] || (s.dust[k] = [0, 0, 0]); G.loot.dust[k].forEach((q, i) => bag[i] += q); }
    for (const b in G.loot.relics) s.relics[b] = (s.relics[b] || 0) + G.loot.relics[b];
    G.loot.ingot.forEach((q, i) => s.ingot[i] += q);
    G.loot.mineral.forEach((q, i) => s.mineral[i] += q);
    s.void += G.loot.void;
    s.stats.kills += G.kills;
    s.stats.runs++;
    if (win) s.stats.wins++;
    M.save(s);
    return { win, obj, stars: rec.stars, newStars, waves, credits, first, vault: Math.round(G.vaultCredits), loot: G.loot };
  };

  HX.Meta = M;
})();
