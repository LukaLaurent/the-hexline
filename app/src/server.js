var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const S = {}, M = () => HX.Meta, E = () => HX.Engine, R = () => HX.Ranked, P = () => HX.Player;
  S.CHUNK = 900;
  S.CHUNK_MAX = 3600;
  S.BUDGET = 900;
  S.FIN_MAX = 1800;
  S.chunkFor = G => { const load = G.enemies.length + Object.keys(G.towers).length; return load < 30 ? 3600 : load < 80 ? 1800 : 900; };
  const fail = (error, status = 400) => ({ error, status });
  const strip = s => { const o = JSON.parse(JSON.stringify(s)); for (const k of M().PREFS) delete o[k]; return o; };
  S.fresh = () => strip(M().fresh());

  S.sbBase = sector => { const d = HX.LEVELS.filter(L => L.sector === sector && !L.exp && !L.tutorial).map(L => L.diff); return Math.round(d.reduce((a, b) => a + b, 0) / d.length * HX.SANDBOX.base * 100) / 100; };
  S.sandboxRun = function (save, body, now, admin) {
    if (!admin && !HX.role(save, 'exp')) return fail('locked');
    const c = body.sandbox || {}, top = M().topSector(save), seed = 1 + Math.floor(Math.random() * 2147483000), t = now && now.getTime ? now.getTime() : Date.now();
    const sb = { n: Math.max(1, Math.min(3, c.n | 0)), size: Math.max(0, Math.min(3, c.size | 0)), tier: Math.max(0, Math.min(top - 1, 4, c.tier | 0)), sector: top, base: S.sbBase(top), seed };
    const mods = {};
    for (const k of HX.modKeys(true)) if (c.mods && c.mods[k]) mods[k] = true;
    const cap = Math.min(HX.THREAT.cap, HX.THREAT.max + Math.round(M().buffs(save).threatCap));
    mods.threat = Math.max(0, Math.min(cap, Math.floor(+c.threat || 0)));
    return { run: { kind: 'play', board: null, level: 'X-1', seed, opts: { ver: HX.VERSION, clamp: true, endless: true, mods, sb, cx2: (save.cx2 || 0) > t, surge: HX.surgeAt(t), auto: !!body.auto, boost: null, voidOn: M().voidOpen(save), B: M().buffs(save), tileInv: [], tileCap: 0, fixed: [] } } };
  };
  S.startRun = function (save, body, now, admin) {
    if (body.sandbox) return S.sandboxRun(save, body, now, admin);
    if (body.board) {
      const ev = R().board(body.board, now);
      if (!ev || !ev.open) return fail('board');
      const idx = HX.LEVELS.findIndex(L => L.id === ev.level);
      if (ev.kind === 'level' && !M().unlocked(save, idx)) return fail('locked');
      const full = ev.mode === 'f';
      return { run: { kind: 'ranked', board: ev.id, level: ev.level, seed: ev.seed, opts: { ver: HX.VERSION, auto: !!body.auto, B: M().buffs(save), tileInv: [], tileCap: 0, fixed: [] } } };
    }
    const idx = HX.LEVELS.findIndex(L => L.id === body.level);
    if (idx < 0 || !M().unlocked(save, idx)) return fail('locked');
    const L = HX.LEVELS[idx], endless = !!body.endless && !L.tutorial;
    if (L.exp && !admin && !HX.role(save, 'exp')) return fail('locked');
    if (endless && !M().modsOpen(save, L.id)) return fail('endless');
    const mods = {}, xp = !!body.xp && (!!admin || HX.role(save, 'exp'));
    if (endless && body.mods) {
      for (const k of HX.modKeys(xp)) if (body.mods[k]) mods[k] = true;
      const cap = Math.min(HX.THREAT.cap, HX.THREAT.max + Math.round(M().buffs(save).threatCap));
      mods.threat = Math.max(0, Math.min(cap, Math.floor(+body.mods.threat || 0)));
    }
    const seed = 1 + Math.floor(Math.random() * 2147483000);
    return { run: { kind: 'play', board: null, level: L.id, seed, opts: { ver: HX.VERSION, clamp: xp && !L.tutorial && M().clampOpen(save), endless, mods, cx2: !L.tutorial && (save.cx2 || 0) > (now && now.getTime ? now.getTime() : Date.now()), surge: L.tutorial ? null : HX.surgeAt(now && now.getTime ? now.getTime() : Date.now()), auto: !!body.auto, boost: M().boostFor(save, L) || null, voidOn: M().voidOpen(save), B: M().buffs(save), tileInv: L.tutorial ? [] : S.tileInv(save), tileCap: L.tutorial ? 0 : M().tileCap(save, L.id), fixed: (save.fixedTiles || {})[L.id] || [] } } };
  };
  S.tileInv = save => (save.tiles || []).map(x => ({ id: x.id, k: x.k, r: x.r }));
  S.duelEv = run => ({ id: 'duel', kind: 'duel', level: run.level, seed: run.seed, mods: {}, ramp: HX.RANKED.ramp, mode: 'h', open: true });
  S.duelReady = save => HX.LEVELS.some((L, i) => !L.tutorial && !L.exp && M().unlocked(save, i));
  S.arena = o => !o.level || o.level === HX.DUEL_MAP.id;
  S.duelOpts = function (save, b) {
    if (!S.duelReady(save)) return null;
    const pick = a => a[Math.floor(Math.random() * a.length)], mains = ['drone', 'dart', 'bulwark', 'glider', 'splitter', 'brute'], main = pick(mains);
    const rest = HX.ENEMY_KINDS.filter(k => k !== main).sort(() => Math.random() - .5);
    const foes = { main, mix: rest.slice(0, 4), boss: pick(HX.BOSS_KINDS) };
    return { foes, level: HX.DUEL_MAP.id, upg: !!b.upg, tiles: !!b.tiles, threat: Math.max(0, Math.min(HX.THREAT.max, Math.floor(+b.threat || 0))), pct: Math.max(HX.DUEL.min, Math.min(HX.DUEL.max, Math.round(+b.pct || HX.DUEL.min))), seed: 1 + Math.floor(Math.random() * 2147483000) };
  };
  S.startDuel = function (save, d, body) {
    const o = d.opts, arena = S.arena(o);
    if (!S.duelReady(save)) return fail('locked');
    let tl;
    if (arena) tl = o.tiles ? { tileInv: S.tileInv(save), tileCap: HX.DUEL.tiles, fixed: [] } : { tileInv: [], tileCap: 0, fixed: [] };
    else {
      const idx = HX.LEVELS.findIndex(L => L.id === o.level);
      if (idx < 0 || HX.LEVELS[idx].exp || !M().unlocked(save, idx)) return fail('locked');
      tl = o.tiles ? { tileInv: S.tileInv(save), tileCap: M().tileCap(save, o.level), fixed: (save.fixedTiles || {})[o.level] || [] } : { tileInv: [], tileCap: 0, fixed: [] };
    }
    return { run: { kind: 'duel', board: null, level: arena ? HX.DUEL_MAP.id : o.level, seed: o.seed, opts: Object.assign({ ver: HX.VERSION, duel: d.id, hell: !!o.hell, tilesOn: !!o.tiles, endless: true, mods: o.hell ? {} : { threat: o.threat }, auto: !!body.auto, boost: null, voidOn: false, duelDef: arena && o.foes ? o.foes : null, B: o.upg === false ? E().defaultBuffs() : M().buffs(save) }, tl) } };
  };
  S.lootPart = l => ({ dust: JSON.parse(JSON.stringify(l.dust || {})), relics: Object.assign({}, l.relics || {}), ingot: (l.ingot || [0, 0, 0]).slice(), mineral: (l.mineral || [0, 0, 0, 0, 0]).slice(), void: l.void || 0 });
  S.scaleLoot = function (l, f) {
    const o = { dust: {}, relics: {}, ingot: l.ingot.map(q => Math.floor(q * f)), mineral: l.mineral.map(q => Math.floor(q * f)), void: Math.floor((l.void || 0) * f) };
    for (const k in l.dust) o.dust[k] = l.dust[k].map(q => Math.floor(q * f));
    for (const b in l.relics) o.relics[b] = Math.floor(l.relics[b] * f);
    return o;
  };
  S.takeLoot = function (s, l) {
    const o = { dust: {}, relics: {}, ingot: [0, 0, 0], mineral: [0, 0, 0, 0, 0], void: 0 };
    for (const k in l.dust) { const bag = s.dust[k] || (s.dust[k] = [0, 0, 0]); o.dust[k] = l.dust[k].map((q, i) => { const x = Math.max(0, Math.min(q, bag[i] || 0)); bag[i] -= x; return x; }); }
    for (const b in l.relics) { const x = Math.max(0, Math.min(l.relics[b], s.relics[b] || 0)); s.relics[b] = (s.relics[b] || 0) - x; o.relics[b] = x; }
    l.ingot.forEach((q, i) => { const x = Math.max(0, Math.min(q, s.ingot[i] || 0)); s.ingot[i] -= x; o.ingot[i] = x; });
    l.mineral.forEach((q, i) => { const x = Math.max(0, Math.min(q, s.mineral[i] || 0)); s.mineral[i] -= x; o.mineral[i] = x; });
    o.void = Math.max(0, Math.min(l.void || 0, s.void || 0)); s.void -= o.void;
    return o;
  };
  S.duelCmp = (a, b) => a.score !== b.score ? (a.score > b.score ? 1 : -1) : a.kills !== b.kills ? (a.kills > b.kills ? 1 : -1) : 0;
  const pub = r => r ? { score: r.score, wave: r.wave, lives: r.lives, kills: r.kills, credits: r.credits, held: r.held ? r.held.credits : 0 } : null;
  S.duelView = function (d, uid, now = new Date()) {
    const me = d.from_id === uid ? 'from' : d.to_id === uid ? 'to' : null, op = me === 'from' ? 'to' : 'from', done = d.status === 'done';
    const o = Object.assign({}, d.opts); delete o.seed;
    return { id: d.id, status: d.status, side: me, from: d.from_name, to: d.to_name, fromId: d.from_id, toId: d.to_id, chat: !!d.chat, opts: o, created: d.created_at, ends: new Date(new Date(d.created_at).getTime() + HX.DUEL.hours * 3600e3).toISOString(),
      played: me ? !!d[me + '_res'] : false, started: me ? !!d[me + '_run'] : false, opPlayed: me ? !!d[op + '_res'] : false,
      my: me ? pub(d[me + '_res']) : null, their: done && me ? pub(d[op + '_res']) : null, result: done ? (d.winner ? (d.winner === uid ? 'win' : 'lose') : 'draw') : null, xfer: done ? (d.xfer || null) : null };
  };
  S.duelSettle = async function (uid, save, d, winner, io, edit) {
    const out = { status: 'done', pct: d.opts.pct, from: d.from_name, to: d.to_name };
    if (!winner) {
      for (const side of ['from', 'to']) { const id = d[side + '_id'], h = d[side + '_res'].held; if (!h) continue; if (id === uid) S.giveHeld(save, h); else await edit(id, s => S.giveHeld(s, h)); }
      await io.addMessages([d.from_id, d.to_id].map(id => ({ uid: id, text: '', meta: { t: 'dres', d: d.id, r: 'draw', vs: id === d.from_id ? d.to_name : d.from_name, lvl: d.opts.level } })));
      return Object.assign(out, { result: 'draw' });
    }
    const loser = winner === d.from_id ? d.to_id : d.from_id, lr = winner === d.from_id ? d.to_res : d.from_res, wr = winner === d.from_id ? d.from_res : d.to_res, f = d.opts.pct / 100;
    const wName = winner === d.from_id ? d.from_name : d.to_name, lName = winner === d.from_id ? d.to_name : d.from_name;
    let got = lr.held || { credits: 0, loot: S.lootPart({}) };
    if (!lr.held) {
      const want = { credits: Math.floor((lr.credits || 0) * f), loot: S.scaleLoot(lr.loot || S.lootPart({}), f) };
      const take = s => { const c = Math.max(0, Math.min(want.credits, Math.floor(s.credits))); s.credits -= c; got = { credits: c, loot: S.takeLoot(s, want.loot) }; };
      if (loser === uid) take(save); else await edit(loser, take);
    }
    const give = s => { S.giveHeld(s, wr.held); S.giveHeld(s, got); s.stats.duelW = (s.stats.duelW || 0) + 1; };
    if (winner === uid) give(save); else await edit(winner, give);
    await io.patchDuel(d.id, { xfer: { credits: got.credits, loot: got.loot } }, null);
    await io.addMessages([{ uid: winner, text: '', meta: { t: 'dres', d: d.id, r: 'win', vs: lName, c: got.credits, pct: d.opts.pct, lvl: d.opts.level } }, { uid: loser, text: '', meta: { t: 'dres', d: d.id, r: 'lose', vs: wName, c: got.credits, pct: d.opts.pct, lvl: d.opts.level } }]);
    if (d.chat && io.addChat) await io.addChat({ user_id: null, name: '', text: '', meta: { t: 'dres', w: wName, l: lName, lvl: d.opts.level, pct: d.opts.pct } });
    return Object.assign(out, { result: winner === uid ? 'win' : 'lose', credits: got.credits });
  };
  S.giveHeld = (s, h) => { if (!h) return; s.credits += h.credits || 0; if (h.loot) M().addLoot(s, h.loot); };
  S.hold = function (save, res, pct) {
    const f = pct / 100, want = { credits: Math.floor((res.credits || 0) * f), loot: S.scaleLoot(res.loot || S.lootPart({}), f) };
    const c = Math.max(0, Math.min(want.credits, Math.floor(save.credits)));
    save.credits -= c;
    return { credits: c, loot: S.takeLoot(save, want.loot) };
  };
  S.duelRefund = async function (uid, save, d, io, edit) {
    if (d.xfer && d.xfer.refund) return;
    for (const side of ['from', 'to']) { const r = d[side + '_res'], id = d[side + '_id']; if (!r || !r.held || !id) continue; if (id === uid) S.giveHeld(save, r.held); else await edit(id, s => S.giveHeld(s, r.held)); }
    await io.patchDuel(d.id, { xfer: { refund: true } }, null);
  };
  S.duelDone = async function (uid, save, run, res, io, edit, now = new Date()) {
    if (!io.getDuel || !res) return null;
    const d = await io.getDuel(run.opts.duel);
    if (!d) return null;
    const side = d.from_id === uid ? 'from' : d.to_id === uid ? 'to' : null;
    if (!side || d[side + '_res'] || !['open', 'live'].includes(d.status)) return null;
    res.held = S.hold(save, res, d.opts.pct);
    await io.patchDuel(d.id, { [side + '_res']: res }, null);
    const x = await io.getDuel(d.id);
    if (!x.from_res || !x.to_res || x.status !== 'live') return { status: 'wait', vs: side === 'from' ? x.to_name : x.from_name, held: res.held.credits, pct: d.opts.pct };
    const c = S.duelCmp(x.from_res, x.to_res), winner = c > 0 ? x.from_id : c < 0 ? x.to_id : null;
    if (!(await io.patchDuel(x.id, { status: 'done', winner, done_at: now.toISOString() }, 'live'))) return { status: 'wait', vs: side === 'from' ? x.to_name : x.from_name };
    const r = await S.duelSettle(uid, save, x, winner, io, edit);
    r.vs = side === 'from' ? x.to_name : x.from_name;
    return r;
  };
  S.createGame = function (run) {
    if (run.kind === 'ranked') return R().create(R().board(run.board), run.opts.auto, run.opts.B, { tileInv: [], fixed: run.opts.fixed });
    const idx = run.opts.sb ? -2 : run.level === HX.DUEL_MAP.id ? -1 : HX.LEVELS.findIndex(L => L.id === run.level), o = run.opts;
    return E().create(idx, { sb: o.sb || undefined, clamp: !!o.clamp && run.kind === 'play', cx2: !!o.cx2, surge: o.surge || undefined, duelDef: o.duelDef || undefined, buffs: o.B, seed: run.seed, endless: o.endless, mods: o.mods, autoCall: o.auto, voidOn: o.voidOn, boost: o.boost || undefined, tileInv: o.tileInv, fixed: o.fixed, tileCap: o.tileCap, ranked: run.kind === 'duel' && o.hell ? S.duelEv(run) : undefined });
  };
  S.stepRun = function (save, run, body) {
    if (run.opts && run.opts.ver && run.opts.ver !== HX.VERSION) return fail('version', 409);
    const G = run.state ? E().restore(run.state) : S.createGame(run);
    const log = Array.isArray(body.log) ? body.log : [];
    if (log.length > 5000) return fail('log');
    const upTo = Math.floor(+body.upTo || 0);
    if (upTo < G.step) return { done: false, step: G.step };
    if (upTo > G.step + S.CHUNK_MAX) return fail('chunk');
    let prev = G.step;
    for (const a of log) { if (!Array.isArray(a) || typeof a[0] !== 'number' || a[0] < prev || a[0] >= upTo + (body.quit ? 1 : 0)) return fail('log'); prev = a[0]; }
    let i = 0;
    const t0 = Date.now();
    while (!G.over && G.step < upTo) { while (i < log.length && log[i][0] === G.step) E().apply(G, log[i++]); E().update(G, 1 / 60); G.ev.length = 0; if (!(G.step & 31) && Date.now() - t0 > S.BUDGET) break; }
    if (body.quit && !G.over && G.step >= upTo) { G.over = 'lose'; G.quit = true; }
    if (body.fin && !G.over && G.step >= upTo) { const end = upTo + S.FIN_MAX; while (!G.over && G.step < end) { E().update(G, 1 / 60); G.ev.length = 0; } if (!G.over) G.over = 'lose'; G.fixed = true; }
    run.state = E().snapshot(G);
    run.step = G.step;
    if (!G.over) return { done: false, step: G.step };
    return S.finishRun(save, run, G);
  };
  S.finishRun = function (save, run, G) {
    run.done = true;
    run.state = null;
    if (run.kind === 'ranked') {
      const res = R().result(G), ev = R().board(run.board), sp = R().split(run.board);
      let first = false;
      if (ev.kind !== 'level') {
        save.stats.events = save.stats.events || {};
        if (ev.kind === 'daily') save.stats.events[ev.key] = true;
        if (!save.evDone[sp.base] && res.wave > 0) { save.evDone[sp.base] = true; first = true; }
      }
      if (ev.mode === 'h') save.stats.hell = Math.max(save.stats.hell || 0, res.wave);
      const r = M().rankFinish(save, G, first ? HX.EV_FIRST : 1);
      save.lastRun = { credits: r.credits, loot: r.loot, used: {} };
      const got = P().check(save);
      run.result = { ranked: res, result: r, ach: got };
      return { done: true, ranked: res, result: r, ach: got, ev };
    }
    const duel = run.kind === 'duel', arena = run.level === HX.DUEL_MAP.id, keep = duel && !arena && !run.opts.tilesOn && save.fixedTiles ? save.fixedTiles[run.level] : undefined;
    if (duel) G.isDuel = true;
    const r = M().finish(save, G);
    if (keep) save.fixedTiles[run.level] = keep;
    if (arena) { if (save.fixedTiles) delete save.fixedTiles[run.level]; delete save.levels[run.level]; }
    save.lastRun = duel ? null : { credits: r.credits, loot: r.loot, used: {} };
    const got = P().check(save);
    const duelRes = duel ? Object.assign(R().result(G), { credits: r.credits, loot: S.lootPart(G.loot) }) : undefined;
    const score = !duel && !G.def.tutorial && !G.sb && !G.clampUsed && run.kind === 'play' ? R().result(G) : undefined;
    if (G.fixed) r.fixed = true;
    run.result = { result: r, ach: got, duelRes };
    return { done: true, result: r, ach: got, duelRes, score };
  };
  S.coopShares = function (a, b) {
    const C = HX.COOP, p = [M().totalStars(a) + C.add, M().totalStars(b) + C.add];
    return p.map((x, i) => Math.round(C.share * Math.max(C.min, Math.min(1, x / p[1 - i])) * 100) / 100);
  };
  S.coopShare = function (run, G, i) {
    const C = HX.COOP, st = run.stars || [0, 0], sf = Math.max(C.min, Math.min(1, (st[i] + C.add) / (st[1 - i] + C.add)));
    const d = G && G.dmgO ? G.dmgO : [0, 0], tot = d[0] + d[1], c = tot > 0 ? d[i] / tot : .5;
    return Math.round(Math.min(1, Math.max(C.share * C.min, C.share * sf * (C.p0 + C.p1 * c))) * 100) / 100;
  };
  S.coopMods = function (save, level, m) {
    const mods = {};
    if (!m || !M().modsOpen(save, level)) return mods;
    for (const k of HX.modKeys(false)) if (m[k]) mods[k] = true;
    const cap = Math.min(HX.THREAT.cap, HX.THREAT.max + Math.round(M().buffs(save).threatCap));
    const th = Math.max(0, Math.min(cap, Math.floor(+m.threat || 0)));
    if (th) mods.threat = th;
    return mods;
  };
  S.coopRun = function (a, b, level, seed, names, mods) {
    const idx = HX.LEVELS.findIndex(L => L.id === level), B = M().buffs(a), B2 = M().buffs(b);
    return { ver: HX.VERSION, level, idx, seed, B, B2, names, mods: mods || {}, share: S.coopShares(a, b), stars: [M().totalStars(a), M().totalStars(b)], tiles: [a, b].map(x => ({ tileInv: S.tileInv(x), tileCap: M().tileCap(x, level) })), maxSpeed: Math.min(Math.max(3, Math.round(B.speedMax)), Math.max(3, Math.round(B2.speedMax))) };
  };
  S.coopGame = run => { const T = run.tiles || [{}, {}]; return E().create(run.idx, { buffs: run.B, seed: run.seed, endless: true, mods: run.mods || {}, autoCall: false, tileInv: T[0].tileInv || [], tileCap: T[0].tileCap || 0, fixed: [], coop: { B2: run.B2, tileInv: T[1].tileInv || [], tileCap: T[1].tileCap || 0 } }); };
  S.coopLoot = function (l, f, rnd) {
    const q = n => { const x = (n || 0) * f, w = Math.floor(x); return w + (rnd() < x - w ? 1 : 0); };
    const o = { dust: {}, relics: {}, ingot: (l.ingot || []).map(q), mineral: (l.mineral || []).map(q), void: q(l.void), keys: (l.keys || []).map(q), cores: {}, tiles: (l.tiles || []).filter(() => rnd() < f).map(x => Object.assign({}, x)) };
    for (const k in l.dust) o.dust[k] = l.dust[k].map(q);
    for (const b in l.relics) { const n = q(l.relics[b]); if (n) o.relics[b] = n; }
    for (const k in l.cores) { const n = q(l.cores[k]); if (n) o.cores[k] = n; }
    return o;
  };
  S.coopFinish = function (save, G, f, rnd = Math.random) {
    const win = G.over === 'win', waves = Math.max(0, win ? G.w : G.w - 1), secF = HX.SECTORS[G.def.sector].reward;
    const credits = Math.round(((waves * 6 + G.runCredits) * secF * M().creditMult(save, G.mods) + G.vaultCredits * M().buffs(save).credits + (G.enCredits || 0)) * f);
    const loot = S.coopLoot(G.loot, f, rnd);
    save.credits += credits;
    save.stats.cr = (save.stats.cr || 0) + credits;
    M().addLoot(save, loot);
    loot.keys.forEach((n, i) => save.keys[i] = (save.keys[i] || 0) + n);
    for (const k in loot.cores) save.cores[k] = (save.cores[k] || 0) + loot.cores[k];
    save.stats.time = (save.stats.time || 0) + G.step / 60;
    save.stats.kills += G.kills;
    save.stats.runs++;
    if (win) save.stats.wins++;
    save.stats.coop = (save.stats.coop || 0) + 1;
    save.lastRun = { credits, loot, used: {} };
    const ach = P().check(save);
    return { win, obj: [false, false, false], stars: 0, newStars: 0, waves, credits, first: false, vault: Math.round(G.vaultCredits * f), loot, used: {}, badges: [], share: f, ach };
  };
  S.rankAch = function (save, ev, rank) {
    const got = [];
    if (ev.kind === 'daily' && rank <= 10 && !save.ach.top10) { save.ach.top10 = true; got.push('top10'); }
    if (ev.kind === 'weekly' && rank <= 10 && !save.ach.top10) { save.ach.top10 = true; got.push('top10'); }
    if (ev.kind === 'weekly' && rank <= 3 && !save.ach.top3w) { save.ach.top3w = true; got.push('top3w'); }
    return got;
  };
  const findNode = (tree, id) => (tree === 'star' ? HX.STAR_TREE : HX.LAB_TREE).find(n => n.id === id);
  const int = (v, lo, hi) => { v = Number(v); return Number.isInteger(v) && v >= lo && v <= hi; };
  S.validAct = function (action, b) {
    const tiers = { dust: 2, ingot: 2, mineral: 4, relic: 0, void: 0 };
    const keyOk = (type, key) => type === 'dust' ? HX.ENEMY_KINDS.includes(key) : type === 'relic' ? HX.BOSS_KINDS.includes(key) : true;
    if (action === 'craft') return ['dust', 'ingot', 'mineral'].includes(b.type) && keyOk(b.type, b.key) && int(b.tier, 0, tiers[b.type]) && (b.target === undefined || b.target === null || int(b.target, 0, 4));
    if (action === 'sell') return b.type in tiers && keyOk(b.type, b.key) && int(b.tier | 0, 0, tiers[b.type]);
    if (action === 'core') return HX.ATTACK_KINDS.includes(b.k) || b.k === 'prime';
    if (action === 'gem') return ['credits', 'loot'].includes(b.kind);
    if (action === 'tilesell' || action === 'tilemerge') return Object.prototype.hasOwnProperty.call(HX.TILES, b.k) && int(b.r, 0, HX.TILE_RAR.length - 1);
    if (action === 'slot' || action === 'enchant') return HX.LEVELS.some(L => L.id === b.level && !L.tutorial);
    if (action === 'chest') return int(b.rar | 0, 0, HX.KEYS.length - 1);
    if (action === 'spin') return true;
    if (action === 'buykey') return Object.prototype.hasOwnProperty.call(HX.KEY_PRICE, b.rar | 0);
    if (action === 'buy') return b.tree === 'star' || b.tree === 'lab';
    if (action === 'ui') {
      const seen = b.seen;
      if (!seen || typeof seen !== 'object' || Array.isArray(seen)) return false;
      const keys = Object.keys(seen);
      if (keys.length > 150 || keys.some(k => !/^[A-Za-z0-9_-]{1,40}$/.test(k) || ['__proto__', 'constructor', 'prototype'].includes(k) || !(typeof seen[k] === 'boolean' || (typeof seen[k] === 'number' && Number.isFinite(seen[k]))))) return false;
      if (!(b.news === undefined || b.news === null || (typeof b.news === 'string' && b.news.length <= 20))) return false;
      if ((b.sound !== undefined && typeof b.sound !== 'boolean') || (b.music !== undefined && typeof b.music !== 'boolean')) return false;
      if (b.lang !== undefined && b.lang !== null && b.lang !== 'en' && b.lang !== 'fr') return false;
      if (b.opt !== undefined) {
        if (!b.opt || typeof b.opt !== 'object' || Array.isArray(b.opt)) return false;
        const ok = Object.keys(b.opt);
        if (ok.length > 30 || ok.some(k => !/^[A-Za-z]{1,20}$/.test(k) || ['constructor', 'prototype'].includes(k) || !(typeof b.opt[k] === 'boolean' || (typeof b.opt[k] === 'number' && Number.isFinite(b.opt[k])) || (typeof b.opt[k] === 'string' && b.opt[k].length <= 12)))) return false;
      }
      return true;
    }
    return true;
  };
  S.act = function (save, action, b) {
    let out = {};
    if (!S.validAct(action, b)) return fail(action);
    if (action === 'buy') { const n = findNode(b.tree, b.id); if (!n || !M().buy(save, b.tree, n)) return fail('buy'); }
    else if (action === 'resetStars') M().resetStars(save);
    else if (action === 'craft') { const n = M().craft(save, b.type, b.key, b.tier | 0, Math.min(9999, b.times | 0 || 1), b.target === undefined || b.target === null ? undefined : b.target | 0); if (!n) return fail('craft'); out.n = n; }
    else if (action === 'sell') { const cr = M().sell(save, b.type, b.key, b.tier | 0, Math.max(1, b.q | 0)); if (!cr) return fail('sell'); out.cr = cr; }
    else if (action === 'spin') { const r = M().spin(save); if (!r) return fail('spin'); out.spin = r; }
    else if (action === 'buykey') { const rar = b.rar | 0, p = HX.KEY_PRICE[rar]; if (!p || save.credits < p) return fail('buykey'); save.credits -= p; save.keys[rar] = (save.keys[rar] || 0) + 1; out.ok = true; }
    else if (action === 'chest') { const rar = b.rar | 0, n = b.all ? Math.min(HX.OPEN_ALL, save.keys[rar] || 0) : 1; const r = n > 0 && M().openChests(save, rar, n); if (!r) return fail('chest'); save.stats.chests = (save.stats.chests || 0) + n; out.items = r; out.n = n; }
    else if (action === 'qclaim') { const r = M().claimQuick(save, b.i | 0); if (!r) return fail('qclaim'); out.reward = r; }
    else if (action === 'claim') { const r = M().claimDaily(save, b.i | 0); if (!r) return fail('claim'); out.reward = r; }
    else if (action === 'core') { if (!M().coreUp(save, b.k)) return fail('core'); }
    else if (action === 'gem') { if (!save.lastRun || !M().useGem(save, b.kind, save.lastRun)) return fail('gem'); }
    else if (action === 'equip') {
      if (b.title !== undefined) { if (!P().titleOk(save, b.title)) return fail('title'); save.title = b.title; }
      if (b.frame !== undefined) { if (!P().frameOk(save, b.frame)) return fail('frame'); save.frame = b.frame; }
      out.profile = { title: save.title || 'rookie', frame: save.frame || 'basic' };
    }
    else if (action === 'daily') M().daily(save);
    else if (action === 'slot') { if (!M().buySlot(save, String(b.level))) return fail('slot'); }
    else if (action === 'enchant') { if (!M().enchant(save, String(b.level), b.c | 0, b.r | 0)) return fail('enchant'); }
    else if (action === 'tilesell') { if (!M().sellTiles(save, String(b.k), b.r | 0, b.n | 0)) return fail('tilesell'); }
    else if (action === 'tilemerge') { if (!M().mergeTiles(save, String(b.k), b.r | 0)) return fail('tilemerge'); }
    else if (action === 'ui') { const ui = save.ui && typeof save.ui === 'object' ? save.ui : {}; const seen = Object.assign({}, ui.seen || {}); for (const k of Object.keys(b.seen)) seen[k] = b.seen[k]; const next = { seen, news: typeof b.news === 'string' ? b.news : ui.news || null }; for (const k of ['sound', 'music']) next[k] = typeof b[k] === 'boolean' ? b[k] : ui[k]; next.lang = b.lang === 'en' || b.lang === 'fr' ? b.lang : ui.lang || null; next.opt = b.opt ? Object.assign({}, b.opt) : ui.opt || null; save.ui = next; return { ok: true }; }
    else return fail('action');
    out.ach = P().check(save);
    return out;
  };

  S.isMod = async (uid, io) => { const r = await io.loadSave(uid); return !!r && HX.role(r.data, 'mod'); };
  S.route = async function (uid, action, body, io, now = new Date()) {
    if (body.version !== HX.VERSION) return fail('version', 409);
    const admin = uid === HX.ADMIN || uid === 'mock';
    if (io.touch) await io.touch(uid);
    if (action === 'ping') return { ok: true };
    if (action === 'online') { const list = io.online ? await io.online() : []; return { n: list.length, list: admin ? list : undefined }; }
    if (action === 'player') {
      const id = String(body.id || '');
      if (!/^[0-9A-Za-z-]{1,40}$/.test(id)) return fail('player');
      const row = await io.loadSave(id), prof = await io.getProfile(id);
      if (!row || !prof || !prof.name) return fail('player', 404);
      const d = M().fix(row.data), st = d.stats || {};
      let best = null;
      HX.LEVELS.forEach(L => { if (!L.tutorial && !L.exp && M().cleared(d, L)) best = L.id; });
      const sc = io.getScore ? await io.getScore(id, 'g:all') : null;
      return { player: { id, name: prof.name, title: prof.title || 'rookie', frame: prof.frame || 'basic', stars: M().totalStars(d), best, hell: st.hell || 0, runs: st.runs || 0, duelW: st.duelW || 0, rank: sc ? await io.rank('g:all', sc) : null, muted: (admin || await S.isMod(uid, io)) && prof.muted_until && new Date(prof.muted_until) > now ? prof.muted_until : null } };
    }
    if (action === 'chat') {
      const op = String(body.op || 'list');
      if (op === 'list') {
        const chat = await io.chatList(80);
        for (const m of chat.filter(x => x.meta && x.meta.t === 'duel').slice(-12)) { const d = await io.getDuel(m.meta.d); if (d) m.meta = Object.assign({}, m.meta, { st: d.status, by: d.status !== 'open' && d.to_name ? d.to_name : null }); }
        return { chat, online: (await io.online()).length };
      }
      if (op === 'del') { if (!admin && !(await S.isMod(uid, io))) return fail('admin', 403); await io.delChat(+body.id); return { ok: true }; }
      if (op !== 'send') return fail('op');
      const prof = await io.getProfile(uid);
      if (!prof || !prof.name) return fail('name');
      if (prof.muted_until && new Date(prof.muted_until) > now) return Object.assign(fail('muted', 403), { until: prof.muted_until });
      const text = S.clean(String(body.text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, HX.DUEL.chatLen));
      if (!text) return fail('chat');
      const last = await io.lastChat(uid), wait = last ? HX.DUEL.chatCd * 1000 - (now - new Date(last)) : 0;
      if (wait > 0) return fail('slow', 429);
      await io.addChat({ user_id: uid, name: prof.name, title: prof.title || 'rookie', frame: prof.frame || 'basic', text });
      const names = [...new Set((text.match(/@([A-Za-z0-9_-]{3,16})/g) || []).map(x => x.slice(1).toLowerCase()))].slice(0, 3), ment = [];
      if (io.findProfile && io.addMessages) for (const n of names) { const p = (await io.findProfile(n)) || (n.includes('_') ? await io.findProfile(n.replace(/_/g, ' ')) : null); if (p && p.id !== uid) ment.push({ uid: p.id, text: '', meta: { t: 'ment', from: prof.name, text: text.slice(0, 140) } }); }
      if (ment.length) await io.addMessages(ment);
      return { ok: true, ment: ment.length };
    }
    if (action === 'report') {
      const text = String(body.text || '').trim().slice(0, 1000), kind = ['idea', 'review'].includes(body.kind) ? body.kind : 'bug';
      if (text.length < 5) return fail('report');
      const last = io.lastReport ? await io.lastReport(uid) : null, wait = last ? S.REPORT_CD - (now - new Date(last)) : 0;
      if (wait > 0) return Object.assign(fail('cooldown', 429), { wait: Math.ceil(wait / 1000) });
      await io.addReport(uid, { kind, text, version: HX.VERSION, info: String(body.info || '').slice(0, 300) });
      if (kind === 'review') {
        for (let k = 0; k < 4; k++) {
          const row = await io.loadSave(uid);
          if (!row) break;
          const d = M().fix(row.data);
          if (!M().reviewOk(d)) break;
          const rw = M().reviewReward(d);
          d.reviewed = true; d.credits += rw.credits; d.keys[rw.key] += 1; d.gems[rw.gem] += 1;
          if (await io.saveSave(uid, d, row.rev)) return { ok: true, reward: rw, save: d };
        }
      }
      return { ok: true };
    }
    let row = await io.loadSave(uid);
    if (!row) { row = { data: S.fresh(), rev: null }; if (!(await io.saveSave(uid, row.data, null))) return fail('busy', 409); row = await io.loadSave(uid); }
    const save = M().fix(row.data);
    M().daily(save); M().quick(save, now.getTime ? now.getTime() : Date.now());
    const later = [];
    const commit = async extra => { if (!(await io.saveSave(uid, save, row.rev))) return fail('busy', 409); for (const f of later) await f(); return Object.assign({ save }, extra); };
    if (save.refund) { const rf = save.refund; delete save.refund; if (io.addMessages) later.push(() => io.addMessages([{ uid, text: '', meta: { t: 'refund', n: rf.n, c: rf.c } }])); }
    const notify = (run, r) => { const x = r && r.result; if (!io.addMessages || !x || run.kind === 'duel' || run.kind === 'ranked' || !(x.waves > 0)) return; later.push(() => io.addMessages([{ uid, text: '', meta: { t: 'save', lvl: run.level, w: x.waves, c: x.credits || 0 } }])); };
    const grant = id => { save.grants = save.grants || []; if (!save.grants.includes(id)) save.grants.push(id); };
    if (HX.BETA) grant('beta');
    if (uid === HX.ADMIN) grant('dev');
    const edit = async (id, fn) => { for (let k = 0; k < 4; k++) { const r = await io.loadSave(id); if (!r) return false; const d = M().fix(r.data); fn(d); if (await io.saveSave(id, d, r.rev)) return true; } return false; };
    const drop = async old => { old.done = true; old.result = { waves: 0, gone: true }; await io.putRun(uid, old); return { done: true, result: old.result }; };
    const closeRun = async old => { if (!(old.opts && old.opts.sb) && old.level !== HX.DUEL_MAP.id && !HX.LEVELS.some(L => L.id === old.level)) return drop(old); let G; try { G = old.state ? E().restore(old.state) : S.createGame(old); } catch (e) { return drop(old); } if (!G.over) { G.over = 'lose'; G.quit = true; } const r = S.finishRun(save, old, G); if (old.kind === 'duel') { r.duel = await S.duelDone(uid, save, old, r.duelRes, io, edit, now); old.result.duel = r.duel; await io.putRun(uid, old); } else { later.push(() => io.putRun(uid, old)); notify(old, r); } return r; };
    if (action === 'deleteMe') { if (!io.deleteUser || body.confirm !== 'DELETE') return fail('delete'); await io.deleteUser(uid); await S.refreshGlobal(io); return { deleted: true }; }
    if (action === 'read') { await io.markRead(uid); return { inbox: await io.getMessages(uid) }; }
    if (action === 'duel') {
      const op = String(body.op || 'list'), expired = d => now - new Date(d.created_at) > HX.DUEL.hours * 3600e3;
      if (op === 'list') {
        const rows = await io.duelsFor(uid);
        let changed = false;
        for (const d of rows) if (['open', 'live'].includes(d.status) && expired(d)) { d.status = 'expired'; await io.patchDuel(d.id, { status: 'expired' }, null); await S.duelRefund(uid, save, d, io, edit); changed = true; }
        const out = { duels: rows.map(d => S.duelView(d, uid, now)) };
        return changed ? commit(out) : out;
      }
      const prof = await io.getProfile(uid);
      if (op === 'new') {
        if (!prof || !prof.name) return fail('name');
        const o = S.duelOpts(save, body);
        if (!o) return fail('locked');
        let to = null;
        if (body.to) { to = await io.findProfile(String(body.to).trim().slice(0, 16)); if (!to || to.id === uid) return fail('target'); }
        const mine = (await io.duelsFor(uid)).filter(d => d.from_id === uid && ['open', 'live'].includes(d.status) && !expired(d)).length;
        if (mine >= HX.DUEL.maxOpen) return fail('many');
        const d = await io.newDuel({ from_id: uid, from_name: prof.name, to_id: to ? to.id : null, to_name: to ? to.name : null, opts: o, status: 'open', chat: !to });
        if (to) await io.addMessages([{ uid: to.id, text: '', meta: { t: 'inv', d: d.id, from: prof.name, lvl: o.level, pct: o.pct } }]);
        else await io.addChat({ user_id: uid, name: prof.name, title: prof.title || 'rookie', frame: prof.frame || 'basic', text: '', meta: { t: 'duel', d: d.id, lvl: o.level, pct: o.pct, upg: o.upg, tiles: o.tiles, threat: o.threat } });
        return { duel: S.duelView(d, uid, now) };
      }
      const d = await io.getDuel(String(body.id || ''));
      if (!d) return fail('duel', 404);
      if (op === 'get') return { duel: S.duelView(d, uid, now) };
      if (op === 'accept') {
        if (!prof || !prof.name) return fail('name');
        if (d.status !== 'open' || expired(d) || d.from_id === uid || (d.to_id && d.to_id !== uid)) return fail('duel');
        if (S.arena(d.opts) ? !S.duelReady(save) : !M().unlocked(save, HX.LEVELS.findIndex(L => L.id === d.opts.level))) return fail('locked');
        if (!(await io.patchDuel(d.id, { to_id: uid, to_name: prof.name, status: 'live' }, 'open'))) return fail('duel');
        await io.addMessages([{ uid: d.from_id, text: '', meta: { t: 'acc', d: d.id, from: prof.name, lvl: d.opts.level } }]);
        return { duel: S.duelView(Object.assign(d, { to_id: uid, to_name: prof.name, status: 'live' }), uid, now) };
      }
      if (op === 'cancel') {
        if (d.status !== 'open') return fail('duel');
        if (d.from_id === uid) { if (!(await io.patchDuel(d.id, { status: 'cancelled' }, 'open'))) return fail('duel'); await S.duelRefund(uid, save, d, io, edit); return commit({ ok: true }); }
        if (d.to_id === uid) { if (!(await io.patchDuel(d.id, { status: 'declined' }, 'open'))) return fail('duel'); await S.duelRefund(uid, save, d, io, edit); return commit({ ok: true }); }
        return fail('duel');
      }
      if (op === 'end') {
        const side = d.from_id === uid ? 'from' : d.to_id === uid ? 'to' : null;
        if (!side || !d[side + '_run'] || d[side + '_res']) return fail('duel');
        const old = await io.getRun(uid, d[side + '_run']);
        if (!old || old.done) return fail('duel');
        const r = await closeRun(old);
        return commit({ duel: r.duel || null });
      }
      return fail('op');
    }
    if (action === 'admin') {
      const op = String(body.op || '');
      if (!admin && !(op === 'mute' && HX.role(save, 'mod'))) return fail('admin', 403);
      if (op === 'list') {
        const rows = await io.listPlayers();
        return { players: rows.map(r => ({ id: r.id, name: r.name || '?', updated: r.updated || null, credits: Math.round((r.data || {}).credits || 0), stars: r.data ? M().totalStars(r.data) : 0, keys: (r.data || {}).keys || [], title: (r.data || {}).title || 'rookie', grants: ((r.data || {}).grants || []).filter(g => g === 'exp' || g === 'mod'), runs: ((r.data || {}).stats || {}).runs || 0 })) };
      }
      if (op === 'give') {
        const g = { tickets: Math.max(0, Math.min(1000, Math.floor(+body.tickets || 0))), credits: Math.max(0, Math.floor(+body.credits || 0)), void: Math.max(0, Math.floor(+body.void || 0)), keys: [0, 1, 2, 3].map(i => Math.max(0, Math.floor(+((body.keys || [])[i]) || 0))), gems: { credits: Math.max(0, Math.floor(+((body.gems || {}).credits) || 0)), loot: Math.max(0, Math.floor(+((body.gems || {}).loot) || 0)) }, title: HX.GRANT_TITLES.includes(body.title) ? body.title : null };
        const text = String(body.text || '').trim().slice(0, 500);
        if (body.target !== 'all' && !/^[0-9A-Za-z-]{1,40}$/.test(String(body.target))) return fail('target');
      const ids = body.target === 'all' ? (await io.listPlayers()).map(r => r.id) : [String(body.target)], done = [];
        for (const id of ids) if (await edit(id, d => { d.credits += g.credits; d.void += g.void; g.keys.forEach((q, i) => d.keys[i] = (d.keys[i] || 0) + q); d.gems.credits += g.gems.credits; d.gems.loot += g.gems.loot; d.tickets = (d.tickets || 0) + g.tickets; if (g.title) { d.grants = d.grants || []; if (!d.grants.includes(g.title)) d.grants.push(g.title); } })) done.push(id);
        if (!done.length) return fail('target');
        await io.addMessages(done.map(id => ({ uid: id, text, gift: g })));
        return { ok: true, n: done.length };
      }
      if (op === 'role') {
        const id = String(body.target || ''), role = String(body.role || '');
        if (!/^[0-9A-Za-z-]{1,40}$/.test(id) || !['exp', 'mod'].includes(role)) return fail('target');
        let grants = null;
        if (!(await edit(id, d => { const g = (d.grants || []).filter(x => x !== role); if (body.on) g.push(role); d.grants = g; if (role === 'exp' && !body.on && d.opt) d.opt.xp = false; grants = g; }))) return fail('target');
        return { ok: true, grants };
      }
      if (op === 'stats') return { stats: await S.stats(io, now) };
      if (op === 'delete') {
        const id = String(body.target || '');
        if (!/^[0-9A-Za-z-]{1,40}$/.test(id) || id === uid || !io.deleteUser) return fail('target');
        await io.deleteUser(id); await S.refreshGlobal(io);
        return { ok: true };
      }
      if (op === 'msg') {
        const text = String(body.text || '').trim().slice(0, 500);
        if (text.length < 2) return fail('msg');
        if (body.target !== 'all' && !/^[0-9A-Za-z-]{1,40}$/.test(String(body.target))) return fail('target');
        const ids = body.target === 'all' ? (await io.listPlayers()).map(r => r.id) : [String(body.target)];
        await io.addMessages(ids.map(id => ({ uid: id, text })));
        return { ok: true, n: ids.length };
      }
      if (op === 'mute') {
        const id = String(body.target || '');
        if (!/^[0-9A-Za-z-]{1,40}$/.test(id) || id === uid) return fail('target');
        const min = Math.max(0, Math.min(43200, Math.floor(+body.minutes || 0))), until = min ? new Date(now.getTime() + min * 60000).toISOString() : null;
        if (!(await io.getProfile(id))) return fail('target');
        if (!admin && (id === HX.ADMIN || HX.role(((await io.loadSave(id)) || {}).data, 'mod'))) return fail('target');
        await io.setMute(id, until);
        if (until) await io.addMessages([{ uid: id, text: '', meta: { t: 'mute', until } }]);
        return { ok: true, until };
      }
      return fail('op');
    }
    if (action === 'load') { await S.settle(uid, save, io, edit, now); const gift = S.dailyGift(save, now); const profile = await io.getProfile(uid); return commit({ profile: profile && profile.name && !/^Player\d{4}$/.test(profile.name) ? profile : null, inbox: [], gift }).then(async out => { if (!out.error && io.getMessages) out.inbox = await io.getMessages(uid); return out; }); }
    if (action === 'name') {
      const name = String(body.name || '').trim();
      if (!/^[A-Za-z0-9 _-]{3,16}$/.test(name) || name.split(/[ _-]+/).some(w => w && S.isBad(S.norm(w)))) return fail('name');
      const r = await io.setProfile(uid, { name, title: save.title || 'rookie', frame: save.frame || 'basic' });
      if (r !== 'ok') return fail(r === 'taken' ? 'taken' : 'name');
      return { profile: await io.getProfile(uid) };
    }
    if (action === 'start') {
      for (const old of await io.openRuns(uid)) await closeRun(old);
      let st, duel = null, side = null;
      if (body.duel) {
        duel = await io.getDuel(String(body.duel));
        side = duel && (duel.from_id === uid ? 'from' : duel.to_id === uid ? 'to' : null);
        if (!duel || !side || duel[side + '_run'] || duel[side + '_res'] || now - new Date(duel.created_at) > HX.DUEL.hours * 3600e3 || !(duel.status === 'live' || (duel.status === 'open' && side === 'from'))) return fail('duel');
        st = S.startDuel(save, duel, body);
      } else st = S.startRun(save, body, now, admin);
      if (st.error) return st;
      const id = await io.putRun(uid, Object.assign({ step: 0, state: null, done: false }, st.run));
      if (duel) await io.patchDuel(duel.id, { [side + '_run']: id }, null);
      const o = st.run.opts;
      return commit({ run: { id, seed: st.run.seed, kind: st.run.kind, board: st.run.board, level: st.run.level, endless: !!o.endless, mods: o.mods || {}, boost: o.boost || null, surge: o.surge || null, cx2: !!o.cx2, voidOn: !!o.voidOn, auto: o.auto, B: o.B, tileInv: o.tileInv || [], fixed: o.fixed || [], tileCap: o.tileCap || 0, duel: o.duel || null, rk: st.run.kind === 'duel' && o.hell ? S.duelEv(st.run) : null, duelDef: o.duelDef || null, sb: o.sb || null, clamp: !!o.clamp, vs: duel ? (side === 'from' ? duel.to_name : duel.from_name) : null } });
    }
    if (action === 'step') {
      const run = await io.getRun(uid, body.id);
      if (!run) return fail('run', 404);
      if (run.done) return Object.assign({ save, done: true }, run.result || {});
      const r = S.stepRun(save, run, body);
      if (r.error) return r;
      if (r.done && run.kind === 'ranked') {
        const best = await io.putScore(uid, run.board, Object.assign({ ver: HX.VERSION }, r.ranked));
        const rank = await io.rank(run.board, best);
        const got = S.rankAch(save, r.ev, rank);
        if (r.ev.kind === 'level') { const pts = await S.refreshGlobal(io), m = String(run.board).endsWith(':h') ? 'h' : 'f'; if (pts && pts[m][uid]) { r.global = await io.rank(S.GBOARD[m], pts[m][uid]); r.gmode = m; } }
        r.ach = (r.ach || []).concat(got); r.best = best; r.rank = rank;
        run.result = Object.assign(run.result || {}, { best, rank, ach: r.ach });
        delete r.ev;
      }
      if (r.done && run.kind === 'duel') { r.duel = await S.duelDone(uid, save, run, r.duelRes, io, edit, now); run.result.duel = r.duel; }
      if (r.done && r.score && io.putScore && !G_QUIT(r) && !(HX.LEVELS.find(L => L.id === run.level) || {}).exp) {
        const board = 'l:' + run.level + ':f';
        r.best = await io.putScore(uid, board, Object.assign({ ver: HX.VERSION }, r.score));
        r.rank = await io.rank(board, r.best);
        await S.refreshGlobal(io);
      }
      delete r.score;
      if (r.done) delete r.duelRes;
      if (!r.done || run.kind === 'duel') await io.putRun(uid, run);
      else { later.push(() => io.putRun(uid, run)); if (r.result && r.result.fixed) notify(run, r); }
      if (!r.done) return { done: false, step: r.step };
      return commit(r);
    }
    if (action === 'close') {
      const run = await io.getRun(uid, body.id);
      if (!run) return fail('run', 404);
      if (run.done) return Object.assign({ save, done: true }, run.result || {});
      const r = await closeRun(run);
      if (r.result) r.result.fixed = true;
      delete r.duelRes; delete r.score;
      return commit(Object.assign(r, { done: true }));
    }
    if (action === 'equip') {
      const r = S.act(save, action, body);
      if (r.error) return r;
      const prof = await io.getProfile(uid);
      if (prof) { r.profile = Object.assign({}, prof, r.profile); await io.setProfile(uid, r.profile); }
      return commit(r);
    }
    if (action === 'resetSave') { Object.assign(save, S.fresh()); for (const k of Object.keys(save)) if (!(k in S.fresh())) delete save[k]; return commit({}); }
    const r = S.act(save, action, body);
    if (r.error) return r;
    return commit(r);
  };

  const G_QUIT = r => !r.result || r.result.waves <= 0;
  S.BAD = ['fuck', 'motherfuck', 'shit', 'bitch', 'cunt', 'asshole', 'pussy', 'bastard', 'nigg', 'fagg', 'whore', 'slut', 'wanker', 'encul', 'niqu', 'connar', 'connass', 'salop', 'putain', 'merde', 'batard', 'pede', 'tapette', 'fdp', 'ntm', 'nique', 'branl', 'bougnoul', 'chatte', 'nichon', 'suceu', 'suceus', 'teub', 'zizi', 'pouffiass', 'grognass', 'trouduc', 'emmerd', 'tafiol', 'gouine', 'negre', 'youpin', 'fck'];
  S.BAD1 = ['dick', 'cock', 'twat', 'fag', 'pute', 'putes', 'con', 'cons', 'conne', 'pd', 'tg', 'chier', 'couille', 'couilles', 'salaud', 'bougnoule', 'negro', 'enfoire', 'cul', 'stfu', 'kys', 'bite', 'bites', 'bitte', 'bittes', 'zob', 'chibre', 'pine', 'suce', 'sucer', 'suces', 'fion', 'tepu', 'tchoin', 'catin', 'conasse', 'mongol', 'mongole', 'gogol', 'tamere', 'tonpere', 'ptn', 'bz', 'nkm', 'vtff', 'vtf', 'tdc'];
  S.norm = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/(.)\1+/g, '$1').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/\$/g, 's');
  S.isBad = n => S.BAD.some(b => n.startsWith(S.norm(b))) || S.BAD1.includes(n);
  S.clean = text => {
    const mask = w => w.replace(/[\p{L}\p{N}$]/gu, '*');
    text = text.replace(/\S+/gu, c => { const j = c.replace(/[^\p{L}\p{N}$]+/gu, ''); return j.length > 1 && /[^\p{L}\p{N}$]/u.test(c.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}$]+$/gu, '')) && S.isBad(S.norm(j)) ? mask(c) : c; });
    text = text.replace(/(?<![\p{L}\p{N}$])[\p{L}\p{N}$](?:[\s._*'-]+[\p{L}\p{N}$](?![\p{L}\p{N}$])){2,}/gu, c => S.isBad(S.norm(c.replace(/[^\p{L}\p{N}$]+/gu, ''))) ? mask(c) : c);
    let prev = '';
    return text.replace(/[\p{L}\p{N}$]+/gu, w => { const n = S.norm(w), bad = S.isBad(n) || (n === 'gueule' && prev === 'ta') || (n === 'mere' && prev === 'ta'); prev = n; return bad ? '*'.repeat(w.length) : w; });
  };
  S.stats = async function (io, now) {
    const rows = (await io.listPlayers()).filter(r => r.data), t = now.getTime ? now.getTime() : Date.now(), n = rows.length || 1, sum = f => rows.reduce((a, r) => a + (+f(r.data) || 0), 0);
    const use = {}, lv = {}, reach = {}, sect = {}, lab = {}, keys = [0, 0, 0, 0];
    for (const r of rows) {
      const d = r.data, st = d.stats || {};
      for (const k in d.usage || {}) use[k] = (use[k] || 0) + d.usage[k];
      for (const k in st.lv || {}) lv[k] = (lv[k] || 0) + st.lv[k];
      for (const k in d.levels || {}) if ((d.levels[k].best || 0) > 0 || d.levels[k].done) reach[k] = (reach[k] || 0) + 1;
      const sc = M().topSector(d); sect[sc] = (sect[sc] || 0) + 1;
      for (const k in d.lab || {}) if (d.lab[k]) lab[k] = (lab[k] || 0) + 1;
      (d.keys || []).forEach((q, i) => { if (i < 4) keys[i] += q || 0; });
    }
    const sc = io.levelScores ? await io.levelScores() : [], mode = m => { const x = sc.filter(s => s.board.endsWith(':' + m)), w = x.map(s => Math.floor(s.score / 1000)); return { n: x.length, avg: w.length ? +(w.reduce((a, b) => a + b, 0) / w.length).toFixed(1) : 0, max: w.length ? Math.max(...w) : 0 }; };
    const runs = sum(d => (d.stats || {}).runs), cr = sum(d => (d.stats || {}).cr), crRuns = rows.filter(r => (r.data.stats || {}).cr).reduce((a, r) => a + (r.data.stats.runs || 0), 0);
    const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
    return {
      players: rows.length, act1: rows.filter(r => r.updated && t - Date.parse(r.updated) < 864e5).length, act7: rows.filter(r => r.updated && t - Date.parse(r.updated) < 7 * 864e5).length,
      runs, avgRuns: +(runs / n).toFixed(1), avgCr: crRuns ? Math.round(cr / crRuns) : 0, avgCredits: Math.round(sum(d => d.credits) / n), avgTime: +(sum(d => (d.stats || {}).time) / n / 3600).toFixed(1),
      avgStars: +(sum(d => M().totalStars(d)) / n).toFixed(1), avgLab: +(sum(d => Object.keys(d.lab || {}).length) / n).toFixed(1), chests: sum(d => (d.stats || {}).chests), avgChests: +(sum(d => (d.stats || {}).chests) / n).toFixed(1),
      keys, gems: [sum(d => (d.gems || {}).credits), sum(d => (d.gems || {}).loot)], tickets: sum(d => d.tickets), spins: sum(d => (d.stats || {}).spins), duelW: sum(d => (d.stats || {}).duelW), evRuns: sum(d => (d.stats || {}).ev),
      hellBest: +(sum(d => (d.stats || {}).hell) / n).toFixed(1), use, lv: top(lv, 12), reach: top(reach, 12), sect, lab: top(lab, 10), h: mode('h'), f: mode('f')
    };
  };
  S.gPts = rank => Math.round(100 / Math.sqrt(rank));
  S.dailyGift = function (save, now) {
    const day = R().day(now);
    if (save.giftDay === day) return null;
    const first = !save.giftDay;
    save.giftDay = day;
    if (first && !(save.stats && save.stats.runs)) return null;
    const g = HX.DAILY_GIFT;
    save.tickets = (save.tickets || 0) + g.tickets;
    for (const [k, q] of g.keys) save.keys[k] = (save.keys[k] || 0) + q;
    return { tickets: g.tickets, keys: g.keys };
  };
  S.refreshGlobal = async function (io) {
    if (!io.levelScores || !io.setGlobal) return null;
    const by = {}, pts = { f: {}, h: {} };
    for (const x of await io.levelScores()) (by[x.board] = by[x.board] || []).push(x);
    for (const b in by) {
      const m = b.endsWith(':h') ? 'h' : 'f', list = by[b].sort((a, c) => c.score - a.score);
      list.forEach((x, i) => { x.rank = i && x.score === list[i - 1].score ? list[i - 1].rank : i + 1; pts[m][x.uid] = (pts[m][x.uid] || 0) + S.gPts(x.rank); });
    }
    const all = new Set([...Object.keys(pts.f), ...Object.keys(pts.h)]);
    for (const m of ['f', 'h']) await io.setGlobal([...all].map(uid => ({ uid, score: pts[m][uid] || 0 })), S.GBOARD[m]);
    return pts;
  };
  S.GBOARD = { f: 'g:all', h: 'g:hell' };
  S.PAY_FROM = Date.UTC(2026, 11, 2, 20);
  S.PAY_GRACE = 3600e3;
  S.paid = new Set();
  S.payJobs = function (now) {
    const t = now.getTime(), out = [];
    for (const back of [1, 2]) { const y = new Date(t - back * 86400000); out.push(['daily', 'd:' + R().day(y), R().ends('daily', y)]); }
    const lw = new Date(t - 7 * 86400000);
    out.push(['weekly', 'w:' + R().week(lw), R().ends('weekly', lw)], ['global', 'g:' + R().week(lw), R().ends('weekly', lw)]);
    return out.filter(([, id, end]) => end > S.PAY_FROM && t >= end + S.PAY_GRACE && !S.paid.has(id));
  };
  S.settle = async function (uid, save, io, edit, now) {
    if (!io.claimPayout || !io.top || !io.addMessages) return;
    for (const [kind, id] of S.payJobs(now)) {
      S.paid.add(id);
      if (!(await io.claimPayout(id))) continue;
      const ev = kind === 'global' ? null : R().base(id, now);
      const boards = kind === 'global' ? [['g:all', 'f'], ['g:hell', 'h']] : [[id + ':h', 'h'], [id + ':f', 'f']], msgs = [];
      for (const [board, m] of boards) {
        const top = await io.top(board, kind === 'global' ? 5 : 500);
        for (let i = 0; i < top.length; i++) {
          const who = top[i].user_id, prize = i < 5 ? HX.EV_PRIZE[kind][i] : HX.EV_REST[kind];
          if (!prize) break;
          const give = s => { for (const [k, q] of prize) s.keys[k] += q; };
          if (who === uid) give(save); else if (!(await edit(who, give))) continue;
          msgs.push({ uid: who, text: '', meta: { t: 'evrw', k: kind, m, r: i + 1, keys: prize, lvl: ev ? ev.level : null } });
        }
      }
      if (msgs.length) await io.addMessages(msgs);
    }
  };
  S.REPORT_CD = 5 * 60 * 1000;
  S.memoryIO = function (store) {
    const db = store || { saves: {}, runs: {}, profiles: {}, scores: {} };
    db.reports = db.reports || [];
    let n = 0;
    return {
      db,
      async loadSave(uid) { const r = db.saves[uid]; return r ? { data: JSON.parse(JSON.stringify(r.data)), rev: r.rev } : null; },
      async saveSave(uid, data, rev) { const r = db.saves[uid]; if (rev === null ? !!r : (!r || r.rev !== rev)) return false; db.saves[uid] = { data: JSON.parse(JSON.stringify(data)), rev: (rev || 0) + 1 }; return true; },
      async getProfile(uid) { return db.profiles[uid] || null; },
      async setProfile(uid, p) { const taken = Object.entries(db.profiles).some(([k, v]) => k !== uid && v.name.toLowerCase() === p.name.toLowerCase()); if (taken) return 'taken'; db.profiles[uid] = Object.assign({}, db.profiles[uid] || {}, p); return 'ok'; },
      async openRuns(uid) { return Object.values(db.runs).filter(r => r.user === uid && !r.done).map(r => JSON.parse(JSON.stringify(r))); },
      async getRun(uid, id) { const r = db.runs[id]; return r && r.user === uid ? JSON.parse(JSON.stringify(r)) : null; },
      async putRun(uid, run) { if (!run.id) run.id = 'r' + Date.now().toString(36) + (n++); run.user = uid; db.runs[run.id] = JSON.parse(JSON.stringify(run)); return run.id; },
      async addMessages(list) { db.messages = db.messages || []; for (const m of list) db.messages.push({ id: (db.msgSeq = (db.msgSeq || 0) + 1), user_id: m.uid, text: m.text || '', gift: m.gift || null, meta: m.meta || null, read: false, created_at: new Date().toISOString() }); },
      async touch(uid) { db.seen = db.seen || {}; db.seen[uid] = Date.now(); },
      async online() { const lim = Date.now() - HX.DUEL.online * 60000; return Object.entries(db.seen || {}).filter(([, v]) => v > lim).sort((a, b) => b[1] - a[1]).map(([id, v]) => ({ id, name: (db.profiles[id] || {}).name || '?', title: (db.profiles[id] || {}).title || 'rookie', seen_at: new Date(v).toISOString() })); },
      async chatList(lim) { return (db.chat || []).slice(-lim).map(x => Object.assign({}, x)); },
      async addChat(r) { db.chat = db.chat || []; db.chat.push(Object.assign({ id: (db.chatSeq = (db.chatSeq || 0) + 1), created_at: new Date().toISOString(), meta: null, title: null, frame: null }, r)); if (db.chat.length > 300) db.chat.splice(0, db.chat.length - 300); },
      async lastChat(uid) { const r = (db.chat || []).filter(x => x.user_id === uid && !x.meta).pop(); return r ? r.created_at : null; },
      async delChat(id) { db.chat = (db.chat || []).filter(x => x.id !== id); },
      async newDuel(r) { db.duels = db.duels || {}; const d = Object.assign({ id: 'd' + Date.now().toString(36) + (n++), seq: (db.duelSeq = (db.duelSeq || 0) + 1), created_at: new Date().toISOString(), from_run: null, to_run: null, from_res: null, to_res: null, winner: null, xfer: null, done_at: null }, r); db.duels[d.id] = JSON.parse(JSON.stringify(d)); return d; },
      async getDuel(id) { const d = (db.duels || {})[id]; return d ? JSON.parse(JSON.stringify(d)) : null; },
      async duelsFor(uid) { return Object.values(db.duels || {}).filter(d => d.from_id === uid || d.to_id === uid).sort((a, b) => b.seq - a.seq).slice(0, 30).map(d => JSON.parse(JSON.stringify(d))); },
      async patchDuel(id, p, cond) { const d = (db.duels || {})[id]; if (!d || (cond && d.status !== cond)) return false; Object.assign(d, JSON.parse(JSON.stringify(p))); return true; },
      async setMute(uid, until) { if (db.profiles[uid]) db.profiles[uid].muted_until = until; },
      async getScore(uid, board) { const p = db.scores[uid + '|' + board]; return p ? p.score : null; },
      async findProfile(name) { const e = Object.entries(db.profiles).find(([, v]) => v.name && v.name.toLowerCase() === name.toLowerCase()); return e ? { id: e[0], name: e[1].name } : null; },
      async getMessages(uid) { return (db.messages || []).filter(m => m.user_id === uid).slice(-30).reverse().map(m => Object.assign({}, m)); },
      async markRead(uid) { for (const m of db.messages || []) if (m.user_id === uid) m.read = true; },
      async listPlayers() { return Object.keys(db.saves).map(id => ({ id, name: (db.profiles[id] || {}).name, data: db.saves[id].data, updated: null })); },
      async addReport(uid, r) { db.reports.unshift(Object.assign({ id: Date.now() + Math.random(), user_id: uid, created_at: new Date().toISOString() }, r)); },
      async lastReport(uid) { const r = db.reports.find(x => x.user_id === uid); return r ? r.created_at : null; },
      async putScore(uid, board, res) { const k = uid + '|' + board, p = db.scores[k]; if (!p || res.score > p.score) db.scores[k] = Object.assign({ uid, board }, res); return Math.max(p ? p.score : 0, res.score); },
      async levelScores() { return Object.values(db.scores).filter(x => x.board.startsWith('l:')).map(x => ({ uid: x.uid, board: x.board, score: x.score })); },
      async setGlobal(list, board = 'g:all') { for (const x of list) { if (x.score > 0) db.scores[x.uid + '|' + board] = { uid: x.uid, board, score: x.score, wave: x.score, lives: 0, kills: 0 }; else delete db.scores[x.uid + '|' + board]; } },
      async claimPayout(id) { db.payouts = db.payouts || {}; if (db.payouts[id]) return false; db.payouts[id] = new Date().toISOString(); return true; },
      async deleteUser(id) { delete db.saves[id]; delete db.profiles[id]; for (const k of Object.keys(db.scores)) if (k.startsWith(id + '|')) delete db.scores[k]; for (const k of Object.keys(db.runs)) if (db.runs[k].user === id) delete db.runs[k]; db.messages = (db.messages || []).filter(m => m.user_id !== id); db.chat = (db.chat || []).filter(m => m.user_id !== id); db.reports = db.reports.filter(r => r.user_id !== id); for (const k of Object.keys(db.duels || {})) if (db.duels[k].from_id === id || db.duels[k].to_id === id) delete db.duels[k]; },
      async sumLevels(uid) { return Object.values(db.scores).filter(x => x.uid === uid && x.board.startsWith('l:')).reduce((a, x) => a + x.wave, 0); },
      async rank(board, score) { return 1 + Object.values(db.scores).filter(x => x.board === board && x.score > score).length; },
      async top(board, lim) { return Object.values(db.scores).filter(x => x.board === board).sort((a, b) => b.score - a.score).slice(0, lim).map(x => Object.assign({ user_id: x.uid }, x, db.profiles[x.uid] || {})); }
    };
  };

  HX.Server = S;
})();
