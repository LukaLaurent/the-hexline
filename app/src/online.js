var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const O = { profile: null, mock: false };
  const cfg = () => HX.ONLINE_CFG || {};
  const AK = 'hexline.auth';
  const t = (k, v) => HX.t(k, v), I = () => HX.I;
  const $ = id => document.getElementById(id);
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  O.mock = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]mock\b/.test(location.search);
  O.ready = () => O.mock || !!(cfg().url && cfg().key);
  O.auth = () => O.mock ? { user: { id: 'mock' } } : get(AK);
  O.signedIn = () => !!(O.auth() && O.auth().user);

  O.signIn = function () {
    if (window.hxDesktop && !O.mock) { window.hxDesktop.signIn(cfg().url); if (HX.UI && HX.UI.flash) HX.UI.flash(t('on.desk')); return; }
    const back = location.href.split('#')[0];
    location.href = `${cfg().url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(back)}`;
  };
  O.signOut = async function () {
    const a = O.auth();
    put(AK, null); O.profile = null;
    if (a && !O.mock) try { await fetch(`${cfg().url}/auth/v1/logout`, { method: 'POST', headers: { apikey: cfg().key, Authorization: 'Bearer ' + a.access_token } }); } catch (e) { }
    location.reload();
  };
  async function token() {
    const a = O.auth();
    if (!a) return null;
    if (O.mock) return 'mock';
    if (Date.now() < a.expires_at - 60000) return a.access_token;
    try {
      const r = await fetch(`${cfg().url}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: cfg().key, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: a.refresh_token }) });
      if (!r.ok) { put(AK, null); return null; }
      const j = await r.json();
      put(AK, { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + j.expires_in * 1000, user: { id: j.user.id } });
      return j.access_token;
    } catch (e) { return a.access_token; }
  }
  async function rest(path, opt = {}) {
    const tk = (await token()) || cfg().key;
    return fetch(`${cfg().url}/rest/v1/${path}`, Object.assign({}, opt, { headers: Object.assign({ apikey: cfg().key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, opt.headers || {}) }));
  }

  let mockIO = null;
  function mockDb() {
    if (!mockIO) {
      const db = get('hexline.mockdb') || { saves: {}, runs: {}, profiles: {}, scores: {} };
      mockIO = HX.Server.memoryIO(db);
    }
    return mockIO;
  }
  let chain = Promise.resolve();
  async function send(action, body) {
    const payload = Object.assign({ version: HX.VERSION, action }, body || {});
    if (O.mock) { const io = mockDb(); const out = await HX.Server.route('mock', action, JSON.parse(JSON.stringify(payload)), io); put('hexline.mockdb', io.db); return JSON.parse(JSON.stringify(out)); }
    for (let tries = 0; tries < 4; tries++) {
      try {
        const tk = await token();
        if (!tk) return { error: 'auth' };
        const r = await fetch(`${cfg().url}/functions/v1/game`, { method: 'POST', headers: { apikey: cfg().key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const j = await r.json().catch(() => ({ error: 'server' }));
        if (r.status === 409 && j.error === 'busy') { await new Promise(res => setTimeout(res, 300 * (tries + 1))); continue; }
        if (r.status >= 500 || r.status === 503) { await new Promise(res => setTimeout(res, 800 * (tries + 1))); continue; }
        return j;
      } catch (e) { await new Promise(res => setTimeout(res, 1000 * (tries + 1))); }
    }
    return { error: 'offline' };
  }
  O.call = function (action, body) {
    const p = chain.then(() => send(action, body));
    chain = p.catch(() => { });
    return p.then(r => {
      if (r && r.save) { HX.Meta.useUi = action === 'load'; HX.save = HX.Meta.merge(r.save); HX.Meta.useUi = false; if (action === 'load') HX.Meta.save(HX.save); }
      if (r && r.profile) O.profile = Object.assign({}, O.profile || {}, r.profile);
      if (r && r.inbox) { O.inbox = r.inbox; if (HX.UI.wallet) HX.UI.wallet(); }
      if (r && r.gift && HX.UI.dailyGift) HX.UI.dailyGift(r.gift);
      if (r && r.error === 'version') O.updateReady('?');
      else if (r && (r.error === 'offline' || r.error === 'server' || r.error === 'engine')) O.lost();
      if (r && r.ach && r.ach.length) r.ach.forEach(id => HX.UI.flash(t('ach.got', { t: t('ttl.' + (HX.ACH.find(a => a.id === id) || {}).title) || id })));
      return r;
    });
  };

  O.inbox = [];
  O.uiSync = function () {
    const su = HX.save.ui || {}, pick = s => ({ seen: s.seen || {}, news: s.news || null, sound: s.sound !== false, music: s.music !== false, lang: s.lang || null, opt: s.opt || {} });
    O.uiPick = pick;
    O.uiSent = JSON.stringify(Object.assign(pick({}), { seen: su.seen || {}, news: su.news || null, sound: su.sound, music: su.music, lang: su.lang || null, opt: su.opt || {} }));
    HX.Meta.onSave = s => {
      if (!s || !s.seen || s !== HX.save || !O.signedIn()) return;
      const j = JSON.stringify(O.uiPick(s));
      if (j === O.uiSent) return;
      clearTimeout(O.uiT);
      O.uiT = setTimeout(() => { const now = JSON.stringify(O.uiPick(HX.save)); if (now === O.uiSent) return; O.uiSent = now; O.call('ui', JSON.parse(now)); }, 2500);
    };
    HX.Meta.onSave(HX.save);
  };
  O.live = function () {
    if (O.mock || O.ws || !O.signedIn()) return;
    let ref = 0, beat = null, tries = 0;
    const topic = 'realtime:hx-inbox';
    const open = async () => {
      const tk = await token();
      if (!tk) return;
      const ws = new WebSocket(`${cfg().url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${cfg().key}&vsn=1.0.0`);
      O.ws = ws;
      const send = (event, payload, tp = topic) => { if (ws.readyState === 1) ws.send(JSON.stringify({ topic: tp, event, payload, ref: String(++ref), join_ref: '1' })); };
      ws.onopen = () => {
        tries = 0;
        send('phx_join', { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: [{ event: 'INSERT', schema: 'public', table: 'messages', filter: 'user_id=eq.' + O.auth().user.id }, { event: 'INSERT', schema: 'public', table: 'chat' }, { event: 'DELETE', schema: 'public', table: 'chat' }] }, access_token: tk });
        clearInterval(beat);
        beat = setInterval(async () => { send('heartbeat', {}, 'phoenix'); const t2 = await token(); if (t2 && t2 !== O.wsToken) { O.wsToken = t2; send('access_token', { access_token: t2 }); } }, 25000);
        O.wsToken = tk;
      };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.event !== 'postgres_changes' || !m.payload || !m.payload.data) return;
        const dt = m.payload.data, rec = dt.record;
        if (dt.table === 'chat') { if (dt.type === 'DELETE') { if (dt.old_record) HX.Community.removed(dt.old_record.id); } else HX.Community.incoming(rec); return; }
        if (!rec || O.inbox.some(x => x.id === rec.id)) return;
        O.inbox.unshift(rec);
        HX.Community.onMessage(rec);
        HX.Sound.play('notify');
        if (HX.Play.G && HX.Play.toast) HX.Play.toast(t('msg.new')); else HX.UI.flash(t('msg.new'));
        HX.UI.wallet();
      };
      ws.onclose = () => { clearInterval(beat); O.ws = null; setTimeout(() => { if (!O.ws) open(); }, Math.min(60000, 2000 * Math.pow(2, tries++))); };
      ws.onerror = () => { try { ws.close(); } catch (x) { } };
    };
    open();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !O.ws) open(); });
  };
  O.update = null;
  O.lost = function () {
    if (HX.Play.G) { O.reloadAfter = true; HX.UI.flash(t('on.lostrun')); return; }
    let last = 0;
    try { last = +sessionStorage.getItem('hexline.rl') || 0; } catch (e) { }
    if (Date.now() - last < 20000) { HX.UI.flash(t('on.lost')); return; }
    try { sessionStorage.setItem('hexline.rl', Date.now()); } catch (e) { }
    banner(t('on.reload'), true);
    setTimeout(() => location.reload(), 1200);
  };
  O.latestReport = async function () {
    if (O.mock) { const r = mockDb().db.reports[0]; return r ? r.id : 0; }
    const r = await rest('reports?select=id&order=id.desc&limit=1');
    const rows = r.ok ? await r.json() : [];
    return rows[0] ? rows[0].id : 0;
  };
  O.checkReports = async function () {
    if (!O.isAdmin()) return;
    try { const id = await O.latestReport(); O.rpLatest = id; HX.UI.wallet(); } catch (e) { }
  };
  O.checkUpdate = async function () {
    try {
      const tx = await (await fetch('src/data.js?u=' + Date.now(), { cache: 'no-store' })).text();
      const m = tx.match(/HX\.VERSION = '([^']+)'/);
      if (m && m[1] !== HX.VERSION) O.updateReady(m[1]);
    } catch (e) { }
  };
  O.watch = function () {
    if (O.mock) return;
    setInterval(() => { O.checkUpdate(); O.checkReports(); if (!document.hidden && !HX.Play.G) O.call('ping'); }, 180000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) O.checkUpdate(); });
  };
  const banner = (msg, spin) => {
    let b = $('updbar');
    if (!b) { b = document.createElement('div'); b.id = 'updbar'; b.className = 'updbar'; document.body.appendChild(b); }
    b.innerHTML = `${spin ? '<i class="spin"></i>' : I().bell}<span></span>`;
    b.querySelector('span').textContent = msg;
    b.classList.remove('hidden');
    return b;
  };
  O.updateReady = function (v) {
    if (O.update) return;
    O.update = v;
    if (HX.Play.G) { const b = banner(t('upd.run')); setTimeout(() => b.classList.add('hidden'), 8000); return; }
    O.applyUpdate();
  };
  O.applyUpdate = async function () {
    let last = 0;
    try { last = +sessionStorage.getItem('hexline.upd') || 0; } catch (e) { }
    if (Date.now() - last < 60000) { const b = banner(t('upd.wait')); setTimeout(() => b.classList.add('hidden'), 6000); O.update = null; return; }
    try { sessionStorage.setItem('hexline.upd', Date.now()); } catch (e) { }
    banner(t('upd.now'), true);
    const urls = [...document.scripts].map(s => s.src).concat([...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href), [location.href.split('#')[0]]).filter(Boolean);
    await Promise.all(urls.map(u => fetch(u, { cache: 'reload' }).catch(() => { })));
    location.reload();
  };

  O.gate = function (done) {
    const sp = document.getElementById('splash'), host = sp && sp.querySelector('.sp-c');
    const g = document.createElement('div');
    g.id = 'gate';
    g.className = host ? 'sp-gate' : 'login';
    const gbtn = `<button class="btn primary big gbtn" id="gIn"><svg viewBox="0 0 48 48" width="22" height="22"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>${t('on.google')}</button>`;
    const draw = (state) => {
      if (sp) sp.classList.toggle('busy', state === 'loading');
      const body = state === 'loading' ? (host ? '' : `<p class="muted">${t('loading')}</p>`)
        : state === 'name' ? `<p>${t('on.pick')}</p><input class="namein" id="gName" maxlength="16" placeholder="${t('on.namerule')}"><small class="gerr" id="gErr"></small><button class="btn primary big" id="gOk">${t('on.save')}</button>`
        : `<p>${t('on.need')}</p>${gbtn}${state === 'error' ? `<small class="gerr">${t('on.lost')}</small>` : ''}`;
      g.innerHTML = host ? `${body}${state === 'loading' ? '' : `<a class="gpriv" href="privacy.html" target="_blank" rel="noopener">${t('on.privlink')}</a>`}`
        : `<div class="lcard"><div class="glogo">${HX.appIcon}</div><h1>THE HEXLINE</h1>${body}<a class="gpriv" href="privacy.html" target="_blank" rel="noopener">${t('on.privlink')}</a></div>`;
      if (host && sp) sp.querySelector('.sp-lab').textContent = state === 'loading' ? t('on.connect') : '';
      if ($('gIn')) $('gIn').onclick = () => O.signIn();
      if ($('gOk')) $('gOk').onclick = async () => {
        const n = $('gName').value.trim();
        if (!/^[A-Za-z0-9 _-]{3,16}$/.test(n)) { $('gErr').textContent = t('on.namerule'); return; }
        $('gOk').disabled = true;
        const r = await O.call('name', { name: n });
        if (r.error) { $('gErr').textContent = t(r.error === 'taken' ? 'on.nametaken' : 'on.namerule'); $('gOk').disabled = false; return; }
        finish();
      };
    };
    const finish = () => { if (host) HX.Splash.close(); else g.remove(); done(); };
    (host || document.body).appendChild(g);
    const go = async () => {
      if (!O.ready()) { draw('error'); return; }
      const h = new URLSearchParams(location.hash.slice(1));
      if (h.get('access_token')) {
        const tk = h.get('access_token');
        history.replaceState(null, '', location.href.split('#')[0]);
        try {
          const u = await (await fetch(`${cfg().url}/auth/v1/user`, { headers: { apikey: cfg().key, Authorization: 'Bearer ' + tk } })).json();
          put(AK, { access_token: tk, refresh_token: h.get('refresh_token'), expires_at: Date.now() + (+h.get('expires_in') || 3600) * 1000, user: { id: u.id } });
        } catch (e) { }
      }
      if (!O.signedIn()) { draw('in'); return; }
      draw('loading');
      const r = await O.call('load');
      if (r.error === 'auth') { put(AK, null); draw('in'); return; }
      if (r.error === 'version') return;
      if (r.error) { draw('error'); O.lost(); return; }
      if (!r.profile || !r.profile.name) { draw('name'); return; }
      finish();
    };
    go();
  };

  O.isMod = () => O.isAdmin() || HX.role(HX.save, 'mod');
  O.isAdmin = () => O.mock || !!(O.auth() && O.auth().user && O.auth().user.id === cfg().admin);
  O.reports = async function () {
    if (O.mock) return mockDb().db.reports.map(r => Object.assign({ name: 'mock' }, r));
    const r = await rest('reports?select=id,user_id,kind,text,version,info,created_at&order=created_at.desc&limit=200');
    const rows = r.ok ? await r.json() : [];
    const ids = [...new Set(rows.map(x => x.user_id))];
    if (ids.length) { const p = await rest(`profiles?id=in.(${ids.join(',')})&select=id,name`); const names = p.ok ? await p.json() : []; for (const x of rows) x.name = (names.find(n => n.id === x.user_id) || {}).name || '?'; }
    return rows;
  };
  O.delReport = async function (id) {
    if (O.mock) { const db = mockDb().db; db.reports = db.reports.filter(x => x.id !== id); put('hexline.mockdb', db); return true; }
    const r = await rest(`reports?id=eq.${id}`, { method: 'DELETE' });
    return r.ok;
  };
  O.top = async function (board, n = 50) {
    if (O.mock) return (await mockDb().top(board, n));
    const r = await rest(`leaderboard?board=eq.${encodeURIComponent(board)}&select=user_id,name,title,frame,score,wave,lives&order=score.desc,created_at.asc&limit=${n}`);
    return r.ok ? r.json() : [];
  };
  O.mine = async function (board) {
    if (O.mock) { const io = mockDb(), me = io.db.scores['mock|' + board]; return me ? Object.assign({ rank: await io.rank(board, me.score) }, me) : null; }
    const r = await rest(`scores?board=eq.${encodeURIComponent(board)}&user_id=eq.${O.auth().user.id}&select=score,wave,lives`);
    const rows = r.ok ? await r.json() : [];
    if (!rows.length) return null;
    const me = rows[0];
    const c = await rest(`scores?board=eq.${encodeURIComponent(board)}&score=gt.${me.score}&select=user_id`, { method: 'HEAD', headers: { Prefer: 'count=exact' } });
    me.rank = (+(c.headers.get('content-range') || '*/0').split('/')[1] || 0) + 1;
    return me;
  };

  HX.Online = O;
})();
