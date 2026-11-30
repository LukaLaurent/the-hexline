var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const O = {};
  const cfg = () => HX.ONLINE_CFG || {};
  const AK = 'hexline.auth', PK = 'hexline.pending';
  const t = (k, v) => HX.t(k, v), I = () => HX.I;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  O.ready = () => !!(cfg().url && cfg().key);
  O.auth = () => get(AK);
  O.signedIn = () => !!(O.auth() && O.auth().user);
  O.profile = null;

  O.signIn = function () {
    if (!O.ready()) return;
    const back = location.href.split('#')[0];
    location.href = `${cfg().url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(back)}`;
  };
  O.signOut = async function () {
    const a = O.auth();
    put(AK, null); O.profile = null;
    if (a) try { await fetch(`${cfg().url}/auth/v1/logout`, { method: 'POST', headers: { apikey: cfg().key, Authorization: 'Bearer ' + a.access_token } }); } catch (e) { }
  };
  async function token() {
    const a = O.auth();
    if (!a) return null;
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
    const r = await fetch(`${cfg().url}/rest/v1/${path}`, Object.assign({}, opt, { headers: Object.assign({ apikey: cfg().key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, opt.headers || {}) }));
    return r;
  }

  O.boot = async function () {
    if (!O.ready()) return;
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('access_token')) {
      const tk = h.get('access_token');
      history.replaceState(null, '', location.href.split('#')[0]);
      try {
        const u = await (await fetch(`${cfg().url}/auth/v1/user`, { headers: { apikey: cfg().key, Authorization: 'Bearer ' + tk } })).json();
        put(AK, { access_token: tk, refresh_token: h.get('refresh_token'), expires_at: Date.now() + (+h.get('expires_in') || 3600) * 1000, user: { id: u.id } });
      } catch (e) { }
    }
    if (O.signedIn()) {
      await O.loadProfile();
      const p = get(PK);
      if (p) { put(PK, null); const msg = await O.submitRun(p.run, p.res); HX.UI.flash(msg.text); }
    }
    if (HX.UI && HX.UI.tab === 'events') HX.UI.show('events');
  };
  O.loadProfile = async function () {
    const uid = O.auth().user.id;
    try {
      let rows = await (await rest(`profiles?id=eq.${uid}&select=id,name`)).json();
      if (!rows.length) {
        const name = 'Player' + Math.floor(1000 + Math.random() * 9000);
        await rest('profiles', { method: 'POST', body: JSON.stringify({ id: uid, name }), headers: { Prefer: 'return=minimal' } });
        rows = [{ id: uid, name }];
      }
      O.profile = rows[0];
    } catch (e) { O.profile = null; }
    return O.profile;
  };
  O.validName = n => /^[A-Za-z0-9 _-]{3,16}$/.test(n);
  O.setName = async function (name) {
    if (!O.signedIn() || !O.validName(name)) return false;
    const r = await rest(`profiles?id=eq.${O.auth().user.id}`, { method: 'PATCH', body: JSON.stringify({ name }), headers: { Prefer: 'return=minimal' } });
    if (r.ok) O.profile = Object.assign({}, O.profile, { name });
    return r.ok;
  };
  O.top = async function (board, n = 50) {
    const r = await rest(`leaderboard?board=eq.${encodeURIComponent(board)}&select=user_id,name,score,wave,lives&order=score.desc,created_at.asc&limit=${n}`);
    return r.ok ? r.json() : [];
  };
  O.mine = async function (board) {
    if (!O.signedIn()) return null;
    const r = await rest(`scores?board=eq.${encodeURIComponent(board)}&user_id=eq.${O.auth().user.id}&select=score,wave,lives`);
    const rows = r.ok ? await r.json() : [];
    if (!rows.length) return null;
    const me = rows[0];
    const c = await rest(`scores?board=eq.${encodeURIComponent(board)}&score=gt.${me.score}&select=user_id`, { method: 'HEAD', headers: { Prefer: 'count=exact' } });
    const range = c.headers.get('content-range') || '*/0';
    me.rank = (+range.split('/')[1] || 0) + 1;
    return me;
  };
  O.submitRun = async function (run, res) {
    if (!O.ready()) return { html: `${I().close} ${t('rk.offline')}`, text: t('rk.offline'), cls: 'bad' };
    if (!O.signedIn()) {
      put(PK, { run, res });
      return { html: `<span>${t('rk.signin')}</span><button class="btn primary sm" onclick="HX.Online.signIn()">${t('on.google')}</button>`, text: t('rk.signin'), cls: '' };
    }
    try {
      const tk = await token();
      const r = await fetch(`${cfg().url}/functions/v1/submit-run`, { method: 'POST', headers: { apikey: cfg().key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(run) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 409) return { html: `${I().close} ${t('rk.update')}`, text: t('rk.update'), cls: 'bad' };
      if (!r.ok || !j.ok) return { html: `${I().close} ${t('rk.fail')}`, text: t('rk.fail'), cls: 'bad' };
      const best = j.best === j.score;
      O.reward(run.board);
      return { html: `${I().check} ${t('rk.ok', { s: HX.fmt(j.score) })}${best ? `  ·  ${t('rk.best')}` : ''}${j.rank ? `  ·  #${j.rank}` : ''}`, text: t('rk.ok', { s: HX.fmt(j.score) }), cls: 'ok' };
    } catch (e) { return { html: `${I().close} ${t('rk.fail')}`, text: t('rk.fail'), cls: 'bad' }; }
  };
  O.reward = function (board) {
    const s = HX.save, k = board[0];
    if (k === 'l') return;
    s.evDone = s.evDone || {};
    if (s.evDone[board]) return;
    s.evDone[board] = true;
    s.keys[k === 'd' ? 0 : 1]++;
    HX.Meta.save(s);
    HX.UI.flash(t(k === 'd' ? 'key.0' : 'key.1') + '  +1');
  };

  HX.Online = O;
})();
