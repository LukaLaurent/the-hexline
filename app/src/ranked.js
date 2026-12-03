var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const R = {};
  HX.RANKED = { coins: 1000, gap: 12, ramp: .6, maxW: Infinity, fullMaxW: Infinity, fullRamp: 4, diff: .9, lvlMax: 10, maxSteps: 60 * 60 * 120, maxLog: 60000 };
  R.hash = function (str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) || 1; };
  const levels = () => HX.LEVELS.filter(L => !L.tutorial && !L.exp);
  const pad = n => String(n).padStart(2, '0');
  R.day = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  R.week = function (d) {
    const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
    return `${y}-W${pad(w)}`;
  };
  R.current = function (now = new Date()) { return { daily: 'd:' + R.day(now), weekly: 'w:' + R.week(now) }; };
  R.split = function (id) { if (typeof id !== 'string') return null; const m = id.match(/^(.*):(h|f)$/); return m ? { base: m[1], mode: m[2] } : { base: id, mode: 'h' }; };
  R.ends = function (kind, now = new Date()) {
    const t = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    if (kind === 'weekly') { const day = now.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 7 - day); }
    return t.getTime();
  };
  const modKeys = () => Object.keys(HX.MODS);
  R.board = function (full, now = new Date()) {
    const sp = R.split(full);
    if (!sp) return null;
    const ev = R.base(sp.base, now);
    if (!ev) return null;
    ev.id = sp.base + ':' + sp.mode; ev.base = sp.base; ev.mode = sp.mode;
    if (sp.mode === 'f') ev.ramp = HX.RANKED.fullRamp * (ev.kind === 'weekly' ? 1.5 : 1);
    return ev;
  };
  R.base = function (id, now = new Date()) {
    if (typeof id !== 'string') return null;
    const [kind, key] = [id.slice(0, 1), id.slice(2)], h = R.hash(id), L = levels();
    if (kind === 'l') {
      const lv = L.find(x => x.id === key);
      if (!lv) return null;
      return { id, kind: 'level', level: lv.id, seed: R.hash('seed' + id), mods: {}, ramp: HX.RANKED.ramp, open: true };
    }
    if (kind === 'd' || kind === 'w') {
      const yest = new Date(now.getTime() - 86400000), lastW = new Date(now.getTime() - 7 * 86400000);
      const open = kind === 'd' ? [R.day(now), R.day(yest)].includes(key) : [R.week(now), R.week(lastW)].includes(key);
      const mk = modKeys(), mods = {}, n = kind === 'd' ? 1 : 2;
      for (let i = 0, g = h; Object.keys(mods).length < n && i < 20; i++) { g = Math.imul(g ^ (g >>> 13), 1274126177) >>> 0; mods[mk[g % mk.length]] = true; }
      return { id, kind: kind === 'd' ? 'daily' : 'weekly', level: L[h % L.length].id, seed: R.hash('seed' + id), mods, ramp: kind === 'd' ? HX.RANKED.ramp : HX.RANKED.ramp * 1.5, open, key };
    }
    return null;
  };
  R.create = function (ev, autoCall, buffs, extra) {
    const idx = HX.LEVELS.findIndex(L => L.id === ev.level);
    return HX.Engine.create(idx, Object.assign({ ranked: ev, seed: ev.seed, mods: ev.mods, autoCall: !!autoCall, buffs }, extra || {}));
  };
  R.result = function (G) {
    const wave = G.over === 'win' ? G.w : Math.max(0, G.w - 1), lives = Math.max(0, Math.ceil(G.lives));
    return { wave, lives, kills: G.kills, score: wave * 1000 + lives * 10 };
  };
  R.replay = function (id, log, autoCall, end, now) {
    const ev = R.board(id, now);
    if (!ev || !Array.isArray(log) || log.length > HX.RANKED.maxLog) return null;
    const G = R.create(ev, autoCall);
    let i = 0, prev = 0;
    for (const a of log) { if (!Array.isArray(a) || typeof a[0] !== 'number' || a[0] < prev) return null; prev = a[0]; }
    const stop = typeof end === 'number' ? Math.min(end, HX.RANKED.maxSteps) : HX.RANKED.maxSteps;
    while (!G.over && G.step < stop) {
      while (i < log.length && log[i][0] === G.step) HX.Engine.apply(G, log[i++]);
      HX.Engine.update(G, 1 / 60);
      G.ev.length = 0;
    }
    if (!G.over) G.over = 'lose';
    return R.result(G);
  };
  HX.Ranked = R;
})();
