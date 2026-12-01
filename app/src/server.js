var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const S = {}, M = () => HX.Meta, E = () => HX.Engine, R = () => HX.Ranked, P = () => HX.Player;
  S.CHUNK = 900;
  S.CHUNK_MAX = 3600;
  S.chunkFor = G => { const load = G.enemies.length + Object.keys(G.towers).length; return load < 30 ? 3600 : load < 80 ? 1800 : 900; };
  const fail = (error, status = 400) => ({ error, status });
  const strip = s => { const o = JSON.parse(JSON.stringify(s)); for (const k of M().PREFS) delete o[k]; return o; };
  S.fresh = () => strip(M().fresh());

  S.startRun = function (save, body, now) {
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
    if (endless && !M().modsOpen(save, L.id)) return fail('endless');
    const mods = {};
    if (endless && body.mods) {
      for (const k of Object.keys(HX.MODS)) if (body.mods[k]) mods[k] = true;
      const cap = Math.min(HX.THREAT.cap, HX.THREAT.max + Math.round(M().buffs(save).threatCap));
      mods.threat = Math.max(0, Math.min(cap, Math.floor(+body.mods.threat || 0)));
    }
    const seed = 1 + Math.floor(Math.random() * 2147483000);
    return { run: { kind: 'play', board: null, level: L.id, seed, opts: { ver: HX.VERSION, endless, mods, auto: !!body.auto, boost: M().boostFor(save, L) || null, voidOn: M().voidOpen(save), B: M().buffs(save), tileInv: L.tutorial ? [] : S.tileInv(save), tileCap: L.tutorial ? 0 : M().tileCap(save, L.id), fixed: (save.fixedTiles || {})[L.id] || [] } } };
  };
  S.tileInv = save => (save.tiles || []).map(x => ({ id: x.id, k: x.k, r: x.r }));
  S.createGame = function (run) {
    if (run.kind === 'ranked') return R().create(R().board(run.board), run.opts.auto, run.opts.B, { tileInv: [], fixed: run.opts.fixed });
    const idx = HX.LEVELS.findIndex(L => L.id === run.level), o = run.opts;
    return E().create(idx, { buffs: o.B, seed: run.seed, endless: o.endless, mods: o.mods, autoCall: o.auto, voidOn: o.voidOn, boost: o.boost || undefined, tileInv: o.tileInv, fixed: o.fixed, tileCap: o.tileCap });
  };
  S.stepRun = function (save, run, body) {
    if (run.opts && run.opts.ver && run.opts.ver !== HX.VERSION) return fail('version', 409);
    const G = run.state ? E().restore(run.state) : S.createGame(run);
    const log = Array.isArray(body.log) ? body.log : [];
    const upTo = Math.floor(+body.upTo || 0);
    if (upTo < G.step || upTo > G.step + S.CHUNK_MAX) return fail('chunk');
    let prev = G.step;
    for (const a of log) { if (!Array.isArray(a) || typeof a[0] !== 'number' || a[0] < prev || a[0] >= upTo + (body.quit ? 1 : 0)) return fail('log'); prev = a[0]; }
    let i = 0;
    while (!G.over && G.step < upTo) { while (i < log.length && log[i][0] === G.step) E().apply(G, log[i++]); E().update(G, 1 / 60); G.ev.length = 0; }
    if (body.quit && !G.over) { G.over = 'lose'; G.quit = true; }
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
      let key = null, bonus = 0;
      if (ev.kind !== 'level') {
        save.stats.events = save.stats.events || {};
        if (ev.kind === 'daily') save.stats.events[ev.key] = true;
        if (!save.evDone[sp.base]) { save.evDone[sp.base] = true; key = HX.EV_KEYS[ev.kind]; for (const [k, q] of key) save.keys[k] += q; const Lv = HX.LEVELS.find(x => x.id === ev.level); bonus = Math.round(HX.EV_FIRST * (res.wave * 6 + (G.runCredits || 0)) * HX.SECTORS[Lv.sector].reward * M().creditMult(save, {})); save.credits += bonus; }
      }
      if (ev.mode === 'h') save.stats.hell = Math.max(save.stats.hell || 0, res.wave);
      const got = P().check(save);
      run.result = { ranked: res, key, ach: got, bonus };
      return { done: true, ranked: res, key, ach: got, ev, bonus };
    }
    const r = M().finish(save, G);
    save.lastRun = { credits: r.credits, loot: r.loot, used: {} };
    const got = P().check(save);
    run.result = { result: r, ach: got };
    return { done: true, result: r, ach: got };
  };
  S.rankAch = function (save, ev, rank) {
    const got = [];
    if (ev.kind === 'daily' && rank <= 10 && !save.ach.top10) { save.ach.top10 = true; got.push('top10'); }
    if (ev.kind === 'weekly' && rank <= 10 && !save.ach.top10) { save.ach.top10 = true; got.push('top10'); }
    if (ev.kind === 'weekly' && rank <= 3 && !save.ach.top3w) { save.ach.top3w = true; got.push('top3w'); }
    return got;
  };
  const findNode = (tree, id) => (tree === 'star' ? HX.STAR_TREE : HX.LAB_TREE).find(n => n.id === id);
  S.act = function (save, action, b) {
    let out = {};
    if (action === 'buy') { const n = findNode(b.tree, b.id); if (!n || !M().buy(save, b.tree, n)) return fail('buy'); }
    else if (action === 'resetStars') M().resetStars(save);
    else if (action === 'craft') { const n = M().craft(save, b.type, b.key, b.tier | 0, Math.min(9999, b.times | 0 || 1), b.target === undefined || b.target === null ? undefined : b.target | 0); if (!n) return fail('craft'); out.n = n; }
    else if (action === 'sell') { const cr = M().sell(save, b.type, b.key, b.tier | 0, Math.max(1, b.q | 0)); if (!cr) return fail('sell'); out.cr = cr; }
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
    else return fail('action');
    out.ach = P().check(save);
    return out;
  };

  S.route = async function (uid, action, body, io, now = new Date()) {
    if (body.version !== HX.VERSION) return fail('version', 409);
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
    const commit = async extra => { if (!(await io.saveSave(uid, save, row.rev))) return fail('busy', 409); return Object.assign({ save }, extra); };
    const grant = id => { save.grants = save.grants || []; if (!save.grants.includes(id)) save.grants.push(id); };
    if (HX.BETA) grant('beta');
    if (uid === HX.ADMIN) grant('dev');
    if (action === 'read') { await io.markRead(uid); return { inbox: await io.getMessages(uid) }; }
    if (action === 'admin') {
      if (uid !== HX.ADMIN && uid !== 'mock') return fail('admin', 403);
      const op = String(body.op || '');
      const edit = async (id, fn) => { for (let k = 0; k < 4; k++) { const r = await io.loadSave(id); if (!r) return false; const d = M().fix(r.data); fn(d); if (await io.saveSave(id, d, r.rev)) return true; } return false; };
      if (op === 'list') {
        const rows = await io.listPlayers();
        return { players: rows.map(r => ({ id: r.id, name: r.name || '?', updated: r.updated || null, credits: Math.round((r.data || {}).credits || 0), stars: r.data ? M().totalStars(r.data) : 0, keys: (r.data || {}).keys || [], title: (r.data || {}).title || 'rookie', runs: ((r.data || {}).stats || {}).runs || 0 })) };
      }
      if (op === 'give') {
        const g = { credits: Math.max(0, Math.floor(+body.credits || 0)), void: Math.max(0, Math.floor(+body.void || 0)), keys: [0, 1, 2, 3].map(i => Math.max(0, Math.floor(+((body.keys || [])[i]) || 0))), gems: { credits: Math.max(0, Math.floor(+((body.gems || {}).credits) || 0)), loot: Math.max(0, Math.floor(+((body.gems || {}).loot) || 0)) }, title: HX.GRANT_TITLES.includes(body.title) ? body.title : null };
        const text = String(body.text || '').trim().slice(0, 500);
        const ids = body.target === 'all' ? (await io.listPlayers()).map(r => r.id) : [String(body.target)], done = [];
        for (const id of ids) if (await edit(id, d => { d.credits += g.credits; d.void += g.void; g.keys.forEach((q, i) => d.keys[i] = (d.keys[i] || 0) + q); d.gems.credits += g.gems.credits; d.gems.loot += g.gems.loot; if (g.title) { d.grants = d.grants || []; if (!d.grants.includes(g.title)) d.grants.push(g.title); } })) done.push(id);
        if (!done.length) return fail('target');
        await io.addMessages(done.map(id => ({ uid: id, text, gift: g })));
        return { ok: true, n: done.length };
      }
      if (op === 'msg') {
        const text = String(body.text || '').trim().slice(0, 500);
        if (text.length < 2) return fail('msg');
        const ids = body.target === 'all' ? (await io.listPlayers()).map(r => r.id) : [String(body.target)];
        await io.addMessages(ids.map(id => ({ uid: id, text })));
        return { ok: true, n: ids.length };
      }
      return fail('op');
    }
    if (action === 'load') { const profile = await io.getProfile(uid); return commit({ profile: profile && profile.name && !/^Player\d{4}$/.test(profile.name) ? profile : null, inbox: io.getMessages ? await io.getMessages(uid) : [] }); }
    if (action === 'name') {
      const name = String(body.name || '').trim();
      if (!/^[A-Za-z0-9 _-]{3,16}$/.test(name)) return fail('name');
      const r = await io.setProfile(uid, { name, title: save.title || 'rookie', frame: save.frame || 'basic' });
      if (r !== 'ok') return fail(r === 'taken' ? 'taken' : 'name');
      return { profile: await io.getProfile(uid) };
    }
    if (action === 'start') {
      for (const old of await io.openRuns(uid)) { const G = old.state ? E().restore(old.state) : S.createGame(old); if (!G.over) { G.over = 'lose'; G.quit = true; } S.finishRun(save, old, G); await io.putRun(uid, old); }
      const st = S.startRun(save, body, now);
      if (st.error) return st;
      const id = await io.putRun(uid, Object.assign({ step: 0, state: null, done: false }, st.run));
      const o = st.run.opts;
      return commit({ run: { id, seed: st.run.seed, kind: st.run.kind, board: st.run.board, level: st.run.level, endless: !!o.endless, mods: o.mods || {}, boost: o.boost || null, voidOn: !!o.voidOn, auto: o.auto, B: o.B, tileInv: o.tileInv || [], fixed: o.fixed || [], tileCap: o.tileCap || 0 } });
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
        if (r.ev.kind === 'level' && io.sumLevels) { const total = await io.sumLevels(uid); await io.putScore(uid, 'g:all', { ver: HX.VERSION, score: total, wave: total, lives: 0, kills: 0 }); r.global = await io.rank('g:all', total); }
        r.ach = (r.ach || []).concat(got); r.best = best; r.rank = rank;
        run.result = Object.assign(run.result || {}, { best, rank, ach: r.ach });
        delete r.ev;
      }
      await io.putRun(uid, run);
      if (!r.done) return { done: false, step: r.step };
      return commit(r);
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
      async addMessages(list) { db.messages = db.messages || []; for (const m of list) db.messages.push({ id: (db.msgSeq = (db.msgSeq || 0) + 1), user_id: m.uid, text: m.text || '', gift: m.gift || null, read: false, created_at: new Date().toISOString() }); },
      async getMessages(uid) { return (db.messages || []).filter(m => m.user_id === uid).slice(-30).reverse().map(m => Object.assign({}, m)); },
      async markRead(uid) { for (const m of db.messages || []) if (m.user_id === uid) m.read = true; },
      async listPlayers() { return Object.keys(db.saves).map(id => ({ id, name: (db.profiles[id] || {}).name, data: db.saves[id].data, updated: null })); },
      async addReport(uid, r) { db.reports.unshift(Object.assign({ id: Date.now() + Math.random(), user_id: uid, created_at: new Date().toISOString() }, r)); },
      async lastReport(uid) { const r = db.reports.find(x => x.user_id === uid); return r ? r.created_at : null; },
      async putScore(uid, board, res) { const k = uid + '|' + board, p = db.scores[k]; if (!p || res.score > p.score) db.scores[k] = Object.assign({ uid, board }, res); return Math.max(p ? p.score : 0, res.score); },
      async sumLevels(uid) { return Object.values(db.scores).filter(x => x.uid === uid && x.board.startsWith('l:')).reduce((a, x) => a + x.wave, 0); },
      async rank(board, score) { return 1 + Object.values(db.scores).filter(x => x.board === board && x.score > score).length; },
      async top(board, lim) { return Object.values(db.scores).filter(x => x.board === board).sort((a, b) => b.score - a.score).slice(0, lim).map(x => Object.assign({ user_id: x.uid }, x, db.profiles[x.uid] || {})); }
    };
  };

  HX.Server = S;
})();
