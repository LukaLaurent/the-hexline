var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const C = { chat: [], online: 0, duels: null, sub: 'chat', timer: null };
  const t = (k, v) => HX.t(k, v), I = () => HX.I, U = () => HX.UI, O = () => HX.Online;
  const $ = id => document.getElementById(id);
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hm = iso => new Date(iso).toLocaleTimeString(HX.lang, { hour: '2-digit', minute: '2-digit' });
  const meId = () => { const a = O().auth(); return a && a.user ? a.user.id : null; };
  C.esc = esc;
  const lvl = id => !id || id === HX.DUEL_MAP.id ? t('lv.' + HX.DUEL_MAP.id) : `${id}  ${t('lv.' + id)}`;
  C.lvl = lvl;
  C.chips = o => { const id = o.lvl || o.level, arena = !id || id === HX.DUEL_MAP.id; return `<div class="dchips"><span>${I().map}${esc(lvl(id))}</span>${arena ? `<span class="${o.upg ? '' : 'off'}">${I().lab}${t(o.upg ? 'du.upgon' : 'du.upgoff')}</span>` : `<span class="${o.hell ? 'hot' : ''}">${o.hell ? I().flame + t('du.hell') : I().wave + t('du.normal')}</span>`}${o.hell ? '' : `<span>${I().flame}${t('du.threat')} ${o.threat || 0}</span>`}<span class="${o.tiles ? '' : 'off'}">${I().tiles}${t(o.tiles ? 'du.tileson' : 'du.tilesoff')}</span><span class="stake">${I().credit}${o.pct}%</span></div>`; };
  C.mult = th => ({ c: HX.fmtx(HX.threatCredits(th || 0)), l: HX.fmtx(HX.threatDrop(th || 0)) });
  C.kv = o => { const id = o.lvl || o.level, arena = !id || id === HX.DUEL_MAP.id, m = C.mult(o.threat), yn = v => `<dd class="${v ? 'y' : 'n'}">${t(v ? 'du.yes' : 'du.no')}</dd>`; return `<dl class="dkv">${arena ? '' : `<dt>${t('du.level')}</dt><dd>${esc(id)}</dd>`}${o.hell ? `<dt>${t('du.hell')}</dt>${yn(true)}` : ''}${arena ? `<dt>${t('du.k.upg')}</dt>${yn(o.upg)}` : ''}<dt>${t('du.k.tiles')}</dt>${yn(o.tiles)}<dt>${t('du.threat')}</dt><dd>${o.threat || 0}</dd><dt>${t('du.stake')}</dt><dd class="g">${o.pct}%</dd><dt>${t('du.k.credits')}</dt><dd>x${m.c}</dd><dt>${t('du.k.loot')}</dt><dd>x${m.l}</dd></dl>`; };
  C.arenaSvg = (w = 88) => { const M = HX.DUEL_MAP, L = HX.Engine.layout(M), cells = []; for (let r = 0; r < HX.ROWS; r++) for (let c = 0; c < HX.COLS; c++) cells.push(`<rect x="${c + .08}" y="${r + .08}" width=".84" height=".84" rx=".18" class="${L.road.has(c + ',' + r) ? 'rd' : M.deposits.some(([x, y]) => x === c && y === r) ? 'dp' : 'fr'}"/>`); const z = L.core; return `<svg class="arena" viewBox="0 0 ${HX.COLS} ${HX.ROWS}" width="${w}" height="${Math.round(w * HX.ROWS / HX.COLS)}">${cells.join('')}<polyline points="${L.pts.map(p => p.join(',')).join(' ')}" class="ln"/><circle cx="${z[0]}" cy="${z[1]}" r=".62" class="cr"/></svg>`; };
  C.mentions = () => { const s = HX.save, at = (s && s.seen && s.seen.ment) || 0; return (O().inbox || []).filter(m => m.meta && m.meta.t === 'ment' && Date.parse(m.created_at) > at).length; };
  C.mtext = (m, mine) => { const me = (O().profile && O().profile.name || '').toLowerCase().replace(/ /g, '_'); return esc(m.text).replace(/@([A-Za-z0-9_-]{3,16})/g, (a, n) => `<b class="ment ${n.toLowerCase() === me ? 'me' : ''}">@${n}</b>`); };
  C.todo = () => (C.duels || []).filter(d => (d.status === 'open' && d.side === 'to') || (d.status === 'live' && !d.played)).length;

  C.show = function (sc) {
    clearInterval(C.timer);
    const sv = HX.save; if (sv && sv.seen && C.mentions()) { sv.seen.ment = Date.now(); HX.Meta.save(sv); setTimeout(() => U().wallet(), 0); }
    const sub = C.sub;
    sc.innerHTML = `<div class="comm"><div class="subtabs seg">${[['chat', 'chat', 'cm.chat'], ['duels', 'duel', 'cm.duels']].map(([k, ic, l]) => `<button data-cs="${k}" class="${sub === k ? 'on' : ''}">${I()[ic]} ${t(l)}${k === 'duels' && C.todo() ? '<i class="cdot"></i>' : ''}</button>`).join('')}</div><div class="cbody" id="commBox"></div></div>`;
    sc.querySelectorAll('[data-cs]').forEach(b => b.onclick = () => { C.sub = b.dataset.cs; HX.Sound.play('ui'); C.show(sc); });
    if (sub === 'chat') C.chatView($('commBox')); else C.duelsView($('commBox'));
    if (!C.duels) C.loadDuels();
  };
  C.open = function (sub) {
    const s = HX.save;
    C.sub = sub || C.sub;
    U().show('community');
  };

  C.chatView = function (box) {
    box.innerHTML = `<div class="chat">
      <div class="chead"><span class="onl"><i></i><b id="cOnl">${C.online}</b>${t('cm.online')}</span><button class="btn primary sm" id="cNew">${I().duel} ${t('du.new')}</button></div>
      <div class="clist" id="cList"></div>
      <form class="cin" id="cForm"><input id="cTxt" maxlength="${HX.DUEL.chatLen}" placeholder="${t('cm.ph')}" autocomplete="off"><button class="btn primary" id="cSend">${t('cm.send')}</button></form></div>`;
    $('cNew').onclick = () => { HX.Sound.play('ui'); C.newDuel(); };
    $('cForm').onsubmit = async e => {
      e.preventDefault();
      const v = $('cTxt').value.trim();
      if (!v) return;
      $('cSend').disabled = true;
      const r = await O().call('chat', { op: 'send', text: v });
      if ($('cSend')) $('cSend').disabled = false;
      if (r.error) { U().flash(r.error === 'muted' ? t('cm.muted', { t: new Date(r.until).toLocaleString(HX.lang, { dateStyle: 'short', timeStyle: 'short' }) }) : t(r.error === 'slow' ? 'cm.slow' : r.error === 'name' ? 'cm.noname' : 'rk.fail')); return; }
      if ($('cTxt')) $('cTxt').value = '';
      C.stick = true;
      if (O().mock || !O().ws) C.load();
    };
    C.render();
    C.load();
    C.timer = setInterval(() => { if (!$('cList')) { clearInterval(C.timer); return; } if (!document.hidden) C.loadOnline(); }, 60000);
  };
  C.load = async function () {
    const r = await O().call('chat', { op: 'list' });
    if (r.error) return;
    C.chat = r.chat || [];
    C.online = r.online || 0;
    C.render();
    C.loadTop();
  };
  C.loadTop = async function () {
    if (C.topAt && Date.now() - C.topAt < 120000) return;
    C.topAt = Date.now();
    try { const rows = await O().top('g:all', 3), m = {}; (rows || []).forEach((x, i) => { const id = x.user_id || x.uid; if (id) m[id] = i + 1; }); const ch = JSON.stringify(m) !== JSON.stringify(C.top3 || {}); C.top3 = m; if (ch && $('cList')) C.render(); } catch (e) { C.topAt = 0; }
  };
  C.loadOnline = async function () {
    const r = await O().call('online');
    if (r.error) return;
    C.online = r.n || 0;
    if ($('cOnl')) $('cOnl').textContent = C.online;
  };
  C.row = function (m) {
    const x = m.meta || {}, mine = m.user_id && m.user_id === meId(), adm = O().isMod();
    const del = adm ? `<button class="cdel" data-del="${m.id}" title="">${I().close}</button>` : '';
    if (x.t === 'dres') return `<div class="csys">${I().trophy}<span>${esc(t('du.chatres', { w: x.w, l: x.l, v: lvl(x.lvl) }))}</span>${del}</div>`;
    const head = `<div class="cmh"><b class="cname" data-pl="${esc(m.user_id)}">${esc(m.name)}</b>${C.top3 && C.top3[m.user_id] ? `<span class="ctop t${C.top3[m.user_id]}" title="${esc(t('ch.top', { n: C.top3[m.user_id] }))}">${I().trophy}#${C.top3[m.user_id]}</span>` : ''}${m.title ? U().ttl(m.title) : ''}<small>${hm(m.created_at)}</small>${del}</div>`;
    const body = x.t === 'duel' ? `<div class="dmini"><div class="dct">${I().duel}<span>${t('du.open1')}</span></div>${C.kv(x)}${x.st && x.st !== 'open' ? `<small class="muted">${x.by ? esc(t('du.takenby', { n: x.by })) : t('du.s.' + x.st)}</small>` : mine ? `<small class="muted">${t('du.yours')}</small>` : `<button class="btn primary sm" data-acc="${esc(x.d)}">${I().play} ${t('du.take')}</button>`}</div>` : `<p>${C.mtext(m)}</p>`;
    const meN = (O().profile && O().profile.name || '').toLowerCase().replace(/ /g, '_'), hit = !mine && meN && new RegExp('@' + meN.replace(/[-_]/g, '\\$&') + '\\b', 'i').test(m.text || '');
    return `<div class="cmsg ${mine ? 'me' : ''} ${hit ? 'hit' : ''}"><span class="cav" role="button" tabindex="0" data-pl="${esc(m.user_id)}">${U().avatar(m.name, m.frame, 36)}</span><div class="cbd">${head}${body}</div></div>`;
  };
  C.render = function () {
    const list = $('cList');
    if (!list) return;
    if ($('cOnl')) $('cOnl').textContent = C.online;
    if (!list.dataset.bound) { list.dataset.bound = '1'; C.stick = true; list.addEventListener('scroll', () => { C.stick = list.scrollHeight - list.scrollTop - list.clientHeight < 60; }, { passive: true }); }
    const stick = C.stick !== false, keep = list.scrollTop;
    list.innerHTML = C.chat.length ? C.chat.map(C.row).join('') : `<p class="muted cempty">${t('cm.empty')}</p>`;
    list.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); C.playerSheet(b.dataset.pl); });
    list.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => C.act('take', b.dataset.acc));
    list.querySelectorAll('[data-del]').forEach(b => b.onclick = () => U().confirm(t('cm.del'), async () => { const r = await O().call('chat', { op: 'del', id: +b.dataset.del }); if (!r.error) { C.chat = C.chat.filter(m => m.id !== +b.dataset.del); C.render(); } }));
    const toEnd = () => { if (stick) list.scrollTop = list.scrollHeight; else list.scrollTop = keep; };
    toEnd();
    requestAnimationFrame(toEnd);
  };
  C.incoming = function (rec) {
    if (!rec || C.chat.some(m => m.id === rec.id)) return;
    C.chat.push(rec);
    if (C.chat.length > 150) C.chat.splice(0, C.chat.length - 150);
    C.render();
  };
  C.removed = function (id) { C.chat = C.chat.filter(m => m.id !== id); C.render(); };

  C.duelsView = function (box) {
    box.innerHTML = `<div class="duels"><div class="dhead"><p class="muted">${t('du.intro')}</p><button class="btn primary" id="dNew">${I().duel} ${t('du.new')}</button></div><div class="dlist" id="dList">${C.duels ? '' : '<div class="spinwrap"><div class="spin"></div></div>'}</div></div>`;
    $('dNew').onclick = () => { HX.Sound.play('ui'); C.newDuel(); };
    if (C.duels) C.renderDuels();
    C.loadDuels();
  };
  C.loadDuels = async function () {
    const r = await O().call('duel', { op: 'list' });
    if (r.error) return;
    C.duels = r.duels || [];
    C.renderDuels();
    const tb = document.querySelector('[data-cs="duels"]');
    if (tb) { const has = tb.querySelector('.cdot'); if (C.todo() && !has) tb.insertAdjacentHTML('beforeend', '<i class="cdot"></i>'); if (!C.todo() && has) has.remove(); }
    U().wallet();
  };
  C.duelCard = function (d) {
    const vs = d.side === 'from' ? d.to : d.from, o = Object.assign({ lvl: d.opts.level }, d.opts);
    const btn = (a, label, cls = 'ghost') => `<button class="btn ${cls} sm" data-da="${a}" data-id="${esc(d.id)}">${label}</button>`;
    let st = '', acts = '';
    if (d.status === 'done') {
      const x = d.xfer && d.xfer.credits !== undefined ? d.xfer.credits : 0;
      const lh = d.xfer && d.xfer.loot && d.result !== 'draw' ? HX.lootHtml(Object.assign({ keys: [], cores: {}, tiles: [] }, d.xfer.loot)) : '';
      st = `<div class="dres ${d.result}"><b>${t('du.r.' + d.result)}</b><span>${t('du.you')}: ${t('du.score', { w: d.my.wave, l: d.my.lives })}</span><span>${esc(vs)}: ${t('du.score', { w: d.their.wave, l: d.their.lives })}</span>${d.result === 'draw' ? `<small>${t('du.drawd')}</small>` : `<small>${t(d.result === 'win' ? 'du.won' : 'du.lost', { c: HX.fmt(x), p: d.opts.pct })}</small>`}${lh && !lh.includes('class="muted"') ? `<div class="dloot"><small>${t(d.result === 'win' ? 'du.lootwon' : 'du.lootlost')}</small>${lh}</div>` : ''}</div>`;
    } else if (['expired', 'cancelled', 'declined'].includes(d.status)) st = `<div class="dst muted">${t('du.s.' + d.status)}</div>`;
    else {
      let s;
      if (d.status === 'open' && d.side === 'to') { s = t('du.s.invite', { n: d.from }); acts = btn('accept', t('du.accept'), 'primary') + btn('decline', t('du.decline')); }
      else if (d.played) s = (d.opPlayed ? t('du.s.settling') : vs ? t('du.s.waitp', { n: vs }) : t('du.s.waito')) + (d.my ? '  ·  ' + t('du.mywave', { w: d.my.wave, l: d.my.lives }) : '');
      else if (d.started) { s = t('du.s.started'); acts = btn('end', t('du.end')); }
      else { s = d.status === 'open' ? (d.chat ? t('du.s.inchat') : t('du.s.sent', { n: vs })) : t('du.s.go'); acts = btn('play', `${I().play} ${t('du.play')}`, 'primary'); }
      if (d.status === 'open' && d.side === 'from') acts += btn('cancel', t('du.cancel'));
      const h = Math.max(0, Math.ceil((new Date(d.ends) - Date.now()) / 3600e3));
      st = `<div class="dst">${esc(s)}</div><small class="muted">${t('du.left', { h })}</small>`;
    }
    return `<div class="dcard big ${d.status} ${d.result || ''}"><div class="dtop">${I().duel}<b>${d.side === 'from' ? t('du.you') : esc(d.from)}</b><span>${t('du.vs')}</span><b>${d.side === 'to' ? t('du.you') : d.to ? esc(d.to) : t('du.anyone')}</b></div>${C.chips(o)}${st}${acts ? `<div class="dacts">${acts}</div>` : ''}</div>`;
  };
  C.renderDuels = function () {
    const box = $('dList');
    if (!box || !C.duels) return;
    box.innerHTML = C.duels.length ? C.duels.map(C.duelCard).join('') : `<p class="muted">${t('du.none')}</p>`;
    box.querySelectorAll('[data-da]').forEach(b => b.onclick = () => C.act(b.dataset.da, b.dataset.id));
  };
  C.act = async function (a, id) {
    HX.Sound.play('ui');
    if (a === 'play') {
      const d = (C.duels || []).find(x => x.id === id);
      if (!d) return;
      const lv = d.opts.level, idx = !lv || lv === HX.DUEL_MAP.id ? -1 : HX.LEVELS.findIndex(L => L.id === lv);
      HX.Play.start(idx, { duel: id });
      return;
    }
    if (a === 'decline' || a === 'cancel' || a === 'end') {
      const ok = await new Promise(res => U().confirm(t(a === 'end' ? 'du.endq' : a === 'cancel' ? 'du.cancelq' : 'du.declineq'), () => res(true), () => res(false)));
      if (!ok) return;
    }
    const r = await O().call('duel', { op: a === 'decline' ? 'cancel' : a === 'take' ? 'accept' : a, id });
    if (r.error) { U().flash(t(r.error === 'locked' ? 'du.nolevel' : r.error === 'name' ? 'cm.noname' : a === 'accept' || a === 'take' ? 'du.gone' : 'rk.fail')); if (a === 'take') C.load(); return; }
    if (a === 'take') { C.duels = null; HX.Play.start(-1, { duel: id }); return; }
    if (a === 'accept') { U().flash(t('du.accepted')); C.sub = 'duels'; if (U().tab === 'community') C.show($('screen')); }
    await C.loadDuels();
  };

  C.newDuel = function (target) {
    const s = HX.save;
    if (!HX.LEVELS.some((L, i) => !L.tutorial && !L.exp && HX.Meta.unlocked(s, i))) { U().flash(t('du.nolevel')); return; }
    const st = { pct: 50, to: target ? 'p' : 'chat' };
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('cm.duels')}</small><h2>${t('du.new')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="arenacard">${C.arenaSvg(84)}<div><b>${t('lv.' + HX.DUEL_MAP.id)}</b><p class="muted">${t('du.arenad')}</p></div></div>
      ${['upg', 'tiles'].map(k => `<label class="tg srow" id="d_${k}"><span><b>${t('du.' + k)}</b><small>${t('du.' + k + 'd')}</small></span><input type="checkbox" ${k === 'upg' ? 'checked' : ''}><i></i></label>`).join('')}
      <h4>${t('du.threat')} <b id="dThrV">0</b></h4><input type="range" class="drange" id="dThr" min="0" max="${HX.THREAT.max}" step="5" value="0"><small class="muted dsm">${t('du.threatd')}</small><small class="dsm dmul" id="dMul"></small>
      <h4>${t('du.stake')} <b id="dPctV">50%</b></h4><input type="range" class="drange" id="dPct" min="${HX.DUEL.min}" max="${HX.DUEL.max}" step="5" value="50"><small class="muted dsm" id="dPctD"></small>
      <h4>${t('du.to')}</h4><div class="seg dseg" id="dTo"><button data-t="chat">${I().chat} ${t('du.tochat')}</button><button data-t="p">${I().user} ${t('du.toplayer')}</button></div>
      <small class="muted dsm" id="dToD"></small>
      <input class="namein hidden" id="dName" maxlength="16" placeholder="${t('du.nameph')}">
      <small class="gerr" id="dErr"></small>
      <div class="sh-actions"><button class="btn primary big" id="dGo">${I().duel} ${t('du.create')}</button></div>`;
    $('shClose').onclick = U().closeSheet;
    const sync = () => {
      $('dThrV').textContent = $('dThr').value;
      const m = C.mult(+$('dThr').value);
      $('dMul').textContent = t('du.mult', { c: m.c, l: m.l });
      st.pct = +$('dPct').value;
      $('dPctV').textContent = st.pct + '%';
      $('dPctD').textContent = t('du.staked', { p: st.pct });
      $('dTo').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === st.to));
      $('dName').classList.toggle('hidden', st.to !== 'p');
      $('dToD').textContent = t(st.to === 'p' ? 'du.topd' : 'du.tochatd');
    };
    $('dTo').querySelectorAll('button').forEach(b => b.onclick = () => { st.to = b.dataset.t; HX.Sound.play('ui'); sync(); if (st.to === 'p') $('dName').focus(); });
    $('dThr').oninput = sync; $('dPct').oninput = sync;
    if (target) $('dName').value = target;
    sync();
    $('dGo').onclick = async () => {
      const to = st.to === 'p' ? $('dName').value.trim() : null;
      if (st.to === 'p' && !/^[A-Za-z0-9 _-]{3,16}$/.test(to || '')) { $('dErr').textContent = t('du.notarget'); return; }
      $('dGo').disabled = true;
      const r = await O().call('duel', { op: 'new', upg: $('d_upg').querySelector('input').checked, tiles: $('d_tiles').querySelector('input').checked, threat: +$('dThr').value, pct: st.pct, to });
      if (!$('dGo')) return;
      $('dGo').disabled = false;
      if (r.error) { $('dErr').textContent = t({ target: 'du.notarget', many: 'du.many', name: 'cm.noname', locked: 'du.nolevel' }[r.error] || 'rk.fail'); return; }
      U().closeSheet();
      HX.Sound.play('reward');
      U().flash(t('du.created'));
      C.duels = null;
      C.sub = st.to === 'chat' ? 'chat' : 'duels';
      if (U().tab === 'community') C.show($('screen')); else U().show('community');
    };
    U().openSheet();
  };

  C.playerSheet = async function (id) {
    if (!id || id === 'null') return;
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('pl.profile')}</small><h2>&nbsp;</h2></div><button class="x" id="shClose">${I().close}</button></div><div class="spinwrap"><div class="spin"></div></div>`;
    $('shClose').onclick = U().closeSheet;
    U().openSheet();
    const r = await O().call('player', { id });
    if (!$('shClose')) return;
    if (r.error || !r.player) { U().closeSheet(); U().fail(); return; }
    const p = r.player, self = id === meId() || (O().mock && id === 'mock');
    const stat = (ic, label, v) => `<div class="pst">${ic}<span><small>${label}</small><b>${v}</b></span></div>`;
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('pl.profile')}</small><h2>${esc(p.name)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="pcard">${U().avatar(p.name, p.frame, 64)}<div><small class="muted">${t('trar.' + (HX.TITLE_RAR[p.title] || 0))}</small>${U().ttl(p.title)}</div></div>
      <div class="pstats">${stat(I().trophy, t('pp.rank'), p.rank ? '#' + HX.fmt(p.rank) : '-')}${stat(I().map, t('pp.best'), p.best ? esc(p.best) + '  ' + esc(t('lv.' + p.best)) : '-')}${stat(I().star, t('stars'), p.stars)}${stat(I().flame, t('pp.hell'), p.hell ? t('wave') + ' ' + p.hell : '-')}${stat(I().duel, t('pp.duels'), p.duelW)}${stat(I().wave, t('pl.runs'), HX.fmt(p.runs))}</div>
      ${!self && O().isMod() ? `<h4>${t('mu.title')}</h4><p class="muted" id="muSt">${p.muted ? esc(t('mu.until', { t: new Date(p.muted).toLocaleString(HX.lang, { dateStyle: 'short', timeStyle: 'short' }) })) : t('mu.none')}</p><div class="mutes">${[[10, 'mu.10m'], [60, 'mu.1h'], [1440, 'mu.1d'], [10080, 'mu.7d'], [0, 'mu.off']].map(([m, k]) => `<button class="btn ${m ? 'ghost' : 'ghost'} sm" data-mu="${m}">${t(k)}</button>`).join('')}</div>` : ''}
      ${self ? '' : `<div class="sh-actions two"><button class="btn ghost big" id="ppMent">@ ${t('cm.ment')}</button><button class="btn primary big" id="ppDuel">${I().duel} ${t('pp.duel')}</button></div>`}`;
    $('shClose').onclick = U().closeSheet;
    $('sheet').querySelectorAll('[data-mu]').forEach(b => b.onclick = async () => {
      const x = await O().call('admin', { op: 'mute', target: id, minutes: +b.dataset.mu });
      if (x.error) { U().fail(); return; }
      if ($('muSt')) $('muSt').textContent = x.until ? t('mu.until', { t: new Date(x.until).toLocaleString(HX.lang, { dateStyle: 'short', timeStyle: 'short' }) }) : t('mu.none');
      U().flash(t(x.until ? 'mu.done' : 'mu.lifted'));
    });
    if ($('ppDuel')) $('ppDuel').onclick = () => { HX.Sound.play('ui'); C.newDuel(p.name); };
    if ($('ppMent')) $('ppMent').onclick = () => { HX.Sound.play('ui'); U().closeSheet(); C.sub = 'chat'; U().show('community'); setTimeout(() => { const i = $('cTxt'); if (i) { i.value = (i.value ? i.value.trimEnd() + ' ' : '') + '@' + p.name.replace(/ /g, '_') + ' '; i.focus(); } }, 50); };
  };

  C.resultHtml = function (d) {
    if (!d) return '';
    if (d.status !== 'done') return `<div class="dbox wait">${I().duel}<span><b>${t('du.saved')}</b><small>${esc(t('du.waitfor', { n: d.vs || t('du.anyone') }))}</small>${d.held !== undefined ? `<small>${t('du.held', { c: HX.fmt(d.held), p: d.pct })}</small>` : ''}</span></div>`;
    return `<div class="dbox ${d.result}">${I().duel}<span><b>${t('du.r.' + d.result)}  ·  ${esc(d.vs || '')}</b><small>${d.result === 'draw' ? t('du.drawd') : t(d.result === 'win' ? 'du.won' : 'du.lost', { c: HX.fmt(d.credits || 0), p: d.pct })}</small></span></div>`;
  };
  C.msgText = function (m) {
    const x = m.meta;
    if (!x) return m.text;
    if (x.t === 'inv') return t('du.m.inv', { n: x.from, l: lvl(x.lvl), p: x.pct });
    if (x.t === 'acc') return t('du.m.acc', { n: x.from, l: lvl(x.lvl) });
    if (x.t === 'evrw') { const k = (x.keys || []).map(([i, q]) => t('key.' + i) + (q > 1 ? ' x' + q : '')).join(', '); return x.k === 'global' ? t(x.m === 'h' ? 'ev.m.rwgh' : 'ev.m.rwg', { r: x.r, k }) : t('ev.m.rw', { e: t('ev.' + x.k), l: x.lvl || '', m: t('mode.' + x.m), r: x.r, k }); }
    if (x.t === 'ment') return t('cm.m.ment', { n: x.from, x: x.text || '' });
    if (x.t === 'refund') return t('rf.msg', { n: x.n, c: HX.fmt(x.c || 0) });
    if (x.t === 'save') return t('rs.msg', { l: lvl(x.lvl), w: x.w, c: HX.fmt(x.c || 0) });
    if (x.t === 'mute') return t('cm.m.mute', { t: new Date(x.until).toLocaleString(HX.lang, { dateStyle: 'short', timeStyle: 'short' }) });
    if (x.t === 'dres') return x.r === 'draw' ? t('du.m.draw', { n: x.vs }) : t(x.r === 'win' ? 'du.m.win' : 'du.m.lose', { n: x.vs, c: HX.fmt(x.c || 0), p: x.pct });
    return m.text || '';
  };
  C.onMessage = function (rec) {
    if (!rec || !rec.meta || !rec.meta.d) return;
    C.loadDuels();
  };

  HX.Community = C;
})();
