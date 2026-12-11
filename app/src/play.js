var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const P = { G: null, paused: false, speed: 1, last: 0, acc: 0, uiT: 0, panelSig: '', popTile: null, tipOpen: false };
  const E = () => HX.Engine, V = () => HX.View, t = (k, v) => HX.t(k, v), I = () => HX.I, Art = () => HX.Art;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ABS = ['barrage', 'halt', 'harvest'];

  P.mount = function () {
    $('game').innerHTML = `
      <canvas id="cv"></canvas>
      <div class="hud tl"><div class="chips"><div class="chip" id="hLives">${I().core}<b></b></div><div class="chip" id="hCoins">${I().coin}<b></b></div><div class="chip" id="hWave">${I().wave}<b></b></div><div class="chip gold hidden" id="hHarvest">${I().harvest}<b></b></div><div class="chip cr hidden" id="hVault">${I().credit}<b></b></div></div><div class="objs hidden" id="hObj"></div></div>
      <div class="hud tr"><button class="rb fsbtn hidden" id="bFs">${I().fit}</button><button class="rb wide" id="bSpeed">${I().speed}<b>x1</b></button><button class="rb" id="bPause">${I().pause}</button></div>
      <div class="hud bl">${ABS.map(k => `<button class="ab ${k}" data-ab="${k}">${I()[k]}<i></i><span></span></button>`).join('')}<div class="abhint hidden" id="abHint"></div></div>
      <div class="hud br"><div class="brrow corow" id="fxRow"><button class="rb fxbtn" id="bFx"></button><button class="rb tilesbtn hidden" id="bTiles">${I().tiles}<i></i></button></div><div class="brrow"><button class="rb foesbtn" id="bFoes" title="${t('foes')}"></button><button class="next" id="bNext"><b></b><small></small></button></div></div>
      <div class="foes hidden" id="foes"></div>
      <div class="pop hidden" id="pop"></div>
      <div class="tpanel hidden" id="tpanel"></div>
      <div class="banner hidden" id="banner"></div>
      <div class="hint hidden" id="hint"></div>
      <div class="tipcard hidden" id="tip"></div>
      <div class="overlay hidden" id="ov"></div>`;
    V().init($('cv'));
    V().onTap = P.tap;
    V().onDouble = () => P.closeAll();
    if (HX.Fs) HX.Fs.bind($('bFs'));
    $('bSpeed').onclick = () => P.cycleSpeed();
    $('bPause').onclick = () => P.pause();
    $('bTiles').onclick = () => P.tileTray();
    $('bFx').onclick = () => P.cycleFx();
    $('bFoes').onclick = () => { HX.Sound.play('ui'); const f = $('foes'); if (!f.classList.contains('hidden')) { f.classList.add('hidden'); return; } P.foes(); };
    $('bNext').onclick = () => { if (!P.G || P.tipOpen) return; P.act('n'); HX.Sound.play('wave'); P.refresh(true); HX.Onboard.on('wave'); };
    document.querySelectorAll('.ab').forEach(b => {
      b.onclick = () => P.ability(b.dataset.ab);
      b.onpointerenter = e => { if (e.pointerType === 'mouse') P.abHint(b.dataset.ab); };
      b.onpointerleave = e => { if (e.pointerType === 'mouse') P.abHint(V().castMode); };
    });
    window.addEventListener('keydown', P.key);
    const live = () => P.G && !P.G.over && document.body.classList.contains('ingame');
    window.addEventListener('popstate', () => {
      if (P.skipPop) { P.skipPop = false; return; }
      if ($('rGuide')) { history.pushState({ hxRun: 1 }, ''); P.guideClose(); return; }
      if (!live()) return;
      history.pushState({ hxRun: 1 }, '');
      if (!P.paused) P.pause();
    });
    window.addEventListener('mouseup', e => { if ((e.button === 3 || e.button === 4) && live()) { e.preventDefault(); if (!P.paused) P.pause(); } });
    window.addEventListener('beforeunload', e => { if (!window.hxDesktop && live()) { e.preventDefault(); e.returnValue = ''; } });
  };

  P.act = function (type, ...args) {
    if (P.G && P.G.coop) return HX.Coop.act(type, args);
    const G = P.G, a = [G.step, type, ...args], r = E().apply(G, a);
    if (G.log && (r || type === 'n' || type === 'a')) G.log.push(a);
    return r;
  };
  P.sync = function () { const G = P.G; if (!G || !G.run) return; const ch = HX.Server.chunkFor(G); while (G.step - G.sent >= ch) P.sendChunk(G, G.sent + ch, false); };
  P.sendChunk = function (G, upTo, quit, fin) {
    const part = [];
    while (G.li < G.log.length && G.log[G.li][0] < upTo) part.push(G.log[G.li++]);
    G.sent = upTo;
    return new Promise(res => { G.q.push({ payload: Object.assign({ id: G.run, upTo, log: part, quit: !!quit }, fin ? { fin: true } : {}), res }); P.pump(G); });
  };
  P.pump = async function (G) {
    if (G.pumping) return;
    G.pumping = true;
    while (G.q.length) {
      const it = G.q[0], r = await HX.Online.call('step', it.payload);
      if (r && !r.error) { if (!r.done && r.step < it.payload.upTo) { it.payload.log = it.payload.log.filter(a => a[0] >= r.step); continue; } G.q.shift(); it.res(r); continue; }
      if (r && ['chunk', 'log', 'run', 'version', 'auth'].includes(r.error)) { G.q.shift(); it.res(r); continue; }
      await new Promise(z => setTimeout(z, 3000));
    }
    G.pumping = false;
  };
  P.tileTray = function (show) {
    let el = $('tilebar');
    if (!el) { el = document.createElement('div'); el.id = 'tilebar'; el.className = 'tilebar hidden'; $('game').appendChild(el); }
    const G = P.G, open = show === undefined ? el.classList.contains('hidden') : show;
    if (!open || !G) { el.classList.add('hidden'); if (P.tileSel) { P.tileSel = null; $('hint').classList.add('hidden'); } return; }
    P.closeAll();
    const left = HX.Engine.tilesLeft(G), groups = {};
    for (const x of G.tileInv) { const q = x.k + '|' + x.r; (groups[q] = groups[q] || []).push(x); }
    const list = Object.values(groups).sort((a, b) => b[0].r - a[0].r);
    el.innerHTML = `<div class="tb-h"><b>${t('tiles')}</b><small>${t('tileleft', { n: left })}</small><button class="x" id="tbX">${I().close}</button></div>${G.coop ? `<p class="cotile">${t('co.tiles')}</p>` : ''}<div class="tb-l">${list.map(g => `<button data-tile="${g[0].id}" title="${t('tile.' + g[0].k)}">${HX.tileIcon(g[0].k, g[0].r, 40)}<small>+${Math.round(HX.TILES[g[0].k].val[g[0].r] * 100)}%</small><em>x${g.length}</em></button>`).join('') || `<p class="muted">${t('notiles')}</p>`}</div><div class="tb-d hidden" id="tbD"></div>`;
    el.classList.remove('hidden');
    $('tbX').onclick = () => P.tileTray(false);
    const btns = el.querySelectorAll('[data-tile]');
    const pick = b => {
      const tl = G.tileInv.find(x => x.id === +b.dataset.tile), n = HX.TILE_RAR[tl.r].runs, d = $('tbD');
      btns.forEach(x => x.classList.toggle('on', x === b));
      d.style.setProperty('--rc', HX.TILE_RAR[tl.r].color);
      d.innerHTML = `${HX.tileIcon(tl.k, tl.r, 44)}<div><b>${t('tile.' + tl.k)} <em>+${Math.round(HX.TILES[tl.k].val[tl.r] * 100)}%</em></b><span>${t('tiled.' + tl.k)}</span><small><i>${t('rar.' + tl.r)}</i>  ·  ${G.coop ? t('co.tile1') : t(n === 1 ? 'tilelast1' : 'tilelast', { n })}</small></div><button class="btn primary" id="tbPut" ${left > 0 ? '' : 'disabled'}>${t('tileput')}</button>`;
      d.classList.remove('hidden');
      $('tbPut').onclick = () => {
        P.tileSel = tl.id;
        $('hint').textContent = (G.coop ? t('tile.' + tl.k) + '  ·  ' + t('co.tile1') : t(n === 1 ? 'tilehint1' : 'tilehint', { k: t('tile.' + tl.k), n })) + '  ·  ' + t('tileplace');
        $('hint').classList.remove('hidden');
        el.classList.add('hidden');
      };
    };
    let lastB = null, lastT = 0;
    btns.forEach(b => b.onclick = () => {
      const now = performance.now(), twice = lastB === b && now - lastT < 400;
      lastB = b; lastT = now;
      HX.Sound.play('ui');
      pick(b);
      if (twice) $('tbPut').click();
    });
    if (btns.length) pick(btns[0]);
  };
  P.cancelPick = function () {
    if (P.tileSel) { P.tileSel = null; $('hint').classList.add('hidden'); return true; }
    if (V().castMode) { V().castMode = null; $('hint').classList.add('hidden'); P.abHint(null); return true; }
    if (!$('pop').classList.contains('hidden') || P.selTower) { P.closeAll(); return true; }
    return false;
  };
  P.maxSpeed = () => P.G ? Math.max(3, Math.round(P.G.B.speedMax)) : 3;
  P.fxMode = () => { const e = HX.save ? HX.save.opt.effects : 'full'; return P.G && P.G.coop && e === 'full' ? 'light' : e; };
  P.fxBtn = function () {
    const b = $('bFx'), m = P.fxMode();
    if (!b) return;
    const l = t('o.effects') + ': ' + t(m === 'min' ? 'fxmin' : m);
    b.innerHTML = I()[m === 'min' ? 'fxmin' : m === 'light' ? 'fxlight' : 'flame'];
    b.title = l; b.setAttribute('aria-label', l);
  };
  P.cycleFx = function () {
    const o = HX.save.opt, co = P.G && P.G.coop, m = P.fxMode();
    o.effects = m === 'full' ? 'light' : m === 'light' ? 'min' : co ? 'light' : 'full';
    HX.Meta.save(HX.save);
    HX.Sound.play('ui');
    P.fxBtn();
    P.toast(t('o.effects') + ': ' + t(o.effects === 'min' ? 'fxmin' : o.effects));
  };
  P.cycleSpeed = function () { if (P.G && P.G.coop) { HX.Coop.speed(); return; } if (HX.Onboard.active && HX.Onboard.step < 7) return; P.speed = P.speed % P.maxSpeed() + 1; HX.Onboard.on('speed'); if (HX.save.opt.keepSpeed) { HX.save.speed = P.speed; HX.Meta.save(HX.save); } P.refresh(true); HX.Sound.play('ui'); };

  P.start = async function (idx, opt = {}) {
    if (P.starting) return;
    if (HX.UI.kbWait) { window.removeEventListener('keydown', HX.UI.kbWait, true); HX.UI.kbWait = null; }
    P.starting = true;
    if (HX.Fs) HX.Fs.sync();
    P.fxBtn();
    const S = HX.save, L = HX.LEVELS[idx];
    let res;
    {
    const body = opt.sandbox ? { sandbox: opt.sandbox, auto: !!S.opt.autoCall } : opt.duel ? { duel: opt.duel, auto: !!S.opt.autoCall } : opt.ranked ? { board: opt.ranked.id, auto: !!S.opt.autoCall } : { level: L.id, endless: !!opt.endless, mods: opt.mods || {}, auto: !!S.opt.autoCall, xp: HX.UI.expOn() };
    HX.UI.busy(true);
    res = await HX.Online.call('start', body);
    HX.UI.busy(false);
    P.starting = false;
    }
    if (!res || res.error || !res.run) { HX.UI.flash(t(res && res.error === 'locked' ? 'locked' : res && res.error === 'duel' ? 'du.gone' : 'rk.fail')); if (opt.duel) HX.Community.loadDuels(); return; }
    const run = res.run;
    const tx = { tileInv: run.tileInv || [], fixed: run.fixed || [], tileCap: run.tileCap || 0 };
    P.G = run.kind === 'ranked' ? HX.Ranked.create(HX.Ranked.board(run.board), run.auto, run.B, tx) : E().create(idx, Object.assign({ buffs: run.B, seed: run.seed, endless: run.endless, mods: run.mods, autoCall: run.auto, voidOn: run.voidOn, boost: run.boost || undefined, surge: run.surge || undefined, cx2: !!run.cx2, ranked: run.rk || undefined, duelDef: run.duelDef || undefined, sb: run.sb || undefined, clamp: !!run.clamp }, tx));
    Object.assign(P.G, { log: [], run: run.id, sent: 0, li: 0, q: [] });
    if (run.kind === 'ranked') opt.ranked = HX.Ranked.board(run.board);
    P.opt = { idx, mods: opt.mods || {}, endless: !!opt.endless, ranked: opt.ranked || null, duel: opt.duel || null, vs: run.vs || null, sandbox: opt.sandbox || null };
    P.paused = false; P.acc = 0; P.tipOpen = false;
    P.speed = S.opt.keepSpeed ? Math.min(S.speed || 1, P.maxSpeed()) : 1;
    P.tips = opt.onboard || opt.ranked ? [] : (P.G.def.tips || []).map(x => x.slice());
    V().reset();
    $('game').classList.remove('hidden');
    document.body.classList.add('ingame');
    if (!window.hxDesktop && !(history.state && history.state.hxRun)) history.pushState({ hxRun: 1 }, '');
    V().dims(P.G.def);
    V().resize(true);
    P.closeAll();
    $('ov').classList.add('hidden');
    $('tip').classList.add('hidden');
    document.querySelectorAll('.ab').forEach(b => b.classList.toggle('off', !!(P.G.mods && P.G.mods.silence)));
    P.objSig = '';
    HX.Sound.mood('game');
    P.refresh(true);
    P.last = performance.now();
    if (!P.raf) P.raf = requestAnimationFrame(P.frame);
    if (opt.ranked) P.banner(t('ev.' + opt.ranked.kind), `${opt.ranked.level}  ${t('lv.' + opt.ranked.level)}`);
    else if (opt.duel) P.banner(t('du.title'), t('du.vsn', { n: run.vs || t('du.anyone') }));
    if (!opt.onboard && !opt.ranked && P.G.deposits.size && !S.seen.mine) { S.seen.mine = true; HX.Meta.save(S); P.tips.unshift([0, 'tip.mine']); }
    if (P.G.boost.kind || P.G.boost.credits > 1) { const b = P.G.boost, k = b.kind || 'credits'; P.banner(t('boost'), t('boostd2.' + k, { c: (b.credits || 1).toFixed(1), l: (b.loot || 1).toFixed(1), v: (b[k] || 1).toFixed(1) })); }
    if (opt.onboard) HX.Onboard.start(); else P.checkTips(0);
  };

  P.bgStep = function () {
    const G = P.G;
    if (G && G.coop && document.hidden) { if (!G.over) HX.Coop.bg(G); return; }
    if (!G || P.paused || G.over || !document.hidden) return;
    const now = performance.now(), dt = Math.min(30, (now - P.last) / 1000);
    P.last = now;
    P.acc += dt * P.speed;
    let n = 0;
    while (P.acc >= 1 / 60 && n < 3600) { E().update(G, 1 / 60); P.acc -= 1 / 60; n++; if (G.over) break; }
    P.acc = Math.min(P.acc, 1);
    G.ev.length = 0;
    P.sync();
    if (G.over && P.finished !== G) P.finish();
  };
  setInterval(() => { if (document.hidden && HX.save && HX.save.opt.bg !== false) P.bgStep(); }, 500);

  P.frame = function (now) {
    P.raf = requestAnimationFrame(P.frame);
    if (HX.save.opt.fps === 30 && now - P.last < 30) return;
    const dt = Math.min(.1, (now - P.last) / 1000);
    P.last = now;
    const G = P.G;
    if (!G) return;
    if (G.coop) { if (!G.over) { HX.Coop.run(G, dt); P.events(); } }
    else if (!P.paused && !G.over) {
      P.acc += dt * P.speed;
      let n = 0;
      while (P.acc >= 1 / 60 && n < 20) { E().update(G, 1 / 60); P.acc -= 1 / 60; n++; }
      if (P.acc > 1 / 60) P.acc = 1 / 60;
      P.events();
      P.sync();
    }
    if (G.over && P.finished !== G) { if (HX.Onboard.active) HX.Onboard.end(); P.finish(); }
    if (!G.over || P.finished !== G) P.overN = 0;
    P.skip = G.coop && HX.Coop.heavy && !P.skip;
    if ((P.overN = (P.overN || 0) + 1) < 40 && !P.skip) V().draw(G, P.paused ? 0 : dt);
    if (P.popTile) P.placePop();
    HX.Onboard.tick();
    P.uiT -= dt;
    if (P.uiT <= 0) { P.uiT = .12; P.refresh(); }
  };

  P.events = function () {
    const G = P.G;
    for (const ev of G.ev) {
      if (ev.type === 'drop') {
        V().addPop(ev);
        const r = ev.ingot !== undefined ? ev.ingot : ev.rar !== undefined ? ev.rar : ev.mineral !== undefined ? 1 : 2;
        HX.Sound.play(ev.relic ? 'relic' : 'drop' + r, r ? .05 : .08);
        if (ev.tile !== undefined) { P.toast(t('tilegot', { k: t('tile.' + ev.tile) })); HX.Sound.play('relic'); continue; }
        if (ev.key !== undefined) { P.toast(t('keygot', { k: t('key.' + ev.key) })); HX.Sound.play('relic'); continue; }
        if (ev.void) P.toast(t('void') + '!');
        else if (r === 2 && ev.rar !== undefined) P.toast(HX.dustName(ev.k, 2) + '!');
        else if (r === 2 && ev.ingot !== undefined) P.toast(t('ing.' + HX.INGOT_KEYS[2]) + '!');
      }
      else if (ev.type === 'vault' || ev.type === 'credit') { V().addPop({ x: ev.x, y: ev.y, txt: '+' + ev.n, col: '#5ef0c8' }); if (ev.type === 'vault') HX.Sound.play('coin', .08); }
      else if (ev.type === 'milestone') { P.banner(t('milestone', { w: ev.w }), t('milestoned')); HX.Sound.play('milestone'); }
      else if (ev.type === 'core') { P.toast(t('coregot', { k: t('t.' + ev.k) })); HX.Sound.play('core'); }
      else if (ev.type === 'energy') HX.Sound.play('energy', .3);
      else if (ev.type === 'lvl') { V().addPop({ x: ev.x, y: ev.y, txt: 'LV ' + ev.n, col: '#ffd23f' }); HX.Sound.play('lvl', .25); }
      else if (ev.type === 'boss') { P.banner(t('b.' + ev.k), t('bd.' + ev.k)); HX.Sound.play('boss'); HX.Sound.mood('boss'); }
      else if (ev.type === 'leak') { HX.Sound.play('leak', .15); const c = $('hLives'); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }
      else if (ev.type === 'wave') { HX.Sound.play('wave'); if (ev.w % 10 !== 0) HX.Sound.mood('game'); P.checkTips(ev.w); }
      else if (ev.type === 'crush') HX.Sound.play('crush', .12);
      else if (ev.type === 'boom') HX.Sound.play(ev.nova ? 'nova' : 'boom', ev.nova ? .15 : .09);
      else if (ev.type === 'shot') { HX.Sound.play('shot_' + ev.kind, { pulse: .07, burst: .1, needle: .08, stasis: .35 }[ev.kind] || .1); if (ev.crit) HX.Sound.play('crit', .12); }
      else if (ev.type === 'kill') HX.Sound.play(ev.boss ? 'bosskill' : 'kill', ev.boss ? .3 : .05);
      else if (ev.type === 'upgrade') HX.Sound.play(ev.br ? 'branch' : ev.tier > HX.TIER_END.at ? 'tiertop' : ev.tier > 3 ? 'tierup' : 'upgrade');
      else if (ev.type === 'build' || ev.type === 'sell') HX.Sound.play(ev.type);
      else if (ev.type === 'cast') HX.Sound.play('cast_' + ev.k, .2);
    }
    G.ev.length = 0;
  };

  P.checkTips = function (w) {
    const i = (P.tips || []).findIndex(x => x[0] <= w);
    if (i < 0) return;
    const [, key] = P.tips.splice(i, 1)[0];
    P.tipOpen = true;
    P.paused = true;
    const el = $('tip');
    el.innerHTML = `<p>${t(key)}</p><button class="btn primary" id="tipOk">${t('gotit')}</button>`;
    el.classList.remove('hidden');
    $('tipOk').onclick = () => { el.classList.add('hidden'); P.tipOpen = false; P.paused = false; P.last = performance.now(); P.checkTips(w); };
  };

  P.objectives = function () {
    const G = P.G, el = $('hObj');
    if (G.def.tutorial || G.endless || G.coop) { el.classList.add('hidden'); return; }
    const rec = HX.Meta.rec(HX.save, G.def.id);
    const lost = G.maxLives - G.lives;
    const st = [
      G.over === 'win' ? 'ok' : G.lives <= 0 ? 'fail' : 'run',
      lost > 5 ? 'fail' : G.over === 'win' ? 'ok' : 'run',
      G.bossLeak ? 'fail' : G.bossKills >= G.bossTotal && G.bossTotal ? 'ok' : 'run'
    ];
    const txt = [t('obj.0', { n: G.maxW }), t('obj.1'), t('obj.2', { n: G.bossTotal })];
    const prog = ['', `${Math.max(0, Math.round(lost))} / 5`, `${G.bossKills} / ${G.bossTotal}`];
    const sig = st.join() + prog.join() + HX.lang;
    if (sig === P.objSig) return;
    P.objSig = sig;
    el.innerHTML = txt.map((x, i) => `<div class="objr ${st[i]} ${rec.obj[i] ? 'had' : ''}"><i>${rec.obj[i] || st[i] === 'ok' ? I().star : st[i] === 'fail' ? I().close : I().starO}</i><span>${x}</span>${prog[i] ? `<em>${prog[i]}</em>` : ''}</div>`).join('');
    el.classList.remove('hidden');
  };

  P.refresh = function (force) {
    const G = P.G;
    if (!G) return;
    $('hLives').querySelector('b').textContent = Math.max(0, Math.ceil(G.lives));
    $('hCoins').querySelector('b').textContent = HX.fmt(G.coins);
    $('hWave').querySelector('b').textContent = `${t('wave')} ${G.w}`;
    const hv = $('hHarvest');
    hv.classList.toggle('hidden', G.harvestT <= 0);
    if (G.harvestT > 0) hv.querySelector('b').textContent = `x2 ${Math.ceil(G.harvestT)}s`;
    const rc = (G.runCredits * HX.SECTORS[G.def.sector].reward + G.vaultCredits + (G.enCredits || 0)) * (G.coop ? HX.Coop.share() : 1);
    $('hVault').classList.toggle('hidden', rc < 1);
    if (rc >= 1) $('hVault').querySelector('b').textContent = '+' + HX.fmt(rc);
    $('bSpeed').querySelector('b').textContent = 'x' + P.speed;
    const tleft = G.tileInv.length ? HX.Engine.tilesLeft(G) : 0;
    $('bTiles').classList.toggle('hidden', tleft <= 0);
    if (tleft > 0) $('bTiles').querySelector('i').textContent = tleft;
    $('bSpeed').classList.toggle('on', P.speed > 1);
    P.objectives();
    const fb = $('bFoes');
    if (fb && fb.dataset.k !== G.def.main) { fb.dataset.k = G.def.main; fb.innerHTML = Art().enemyImg(G.def.main, 30); }
    const nb = $('bNext');
    nb.classList.toggle('wait', G.running && !E().canCall(G));
    if (!G.running) { nb.querySelector('b').textContent = t('start'); nb.querySelector('small').textContent = G.endless ? t('endless') : t('waves', { n: G.maxW }); nb.disabled = false; nb.classList.add('pulse'); }
    else {
      nb.classList.remove('pulse');
      const done = G.w >= G.maxW;
      nb.disabled = done;
      nb.querySelector('b').textContent = done ? t('wave') + ' ' + G.w : `${Math.ceil(G.timer)}s`;
      nb.querySelector('small').textContent = done ? '' : t('next');
    }
    for (const b of document.querySelectorAll('.ab')) {
      const k = b.dataset.ab;
      if (HX.ABILITIES[k].passive) {
        const max = E().harvestCd(G), on = G.harvestT > 0, left = G.running && G.harvestNext ? Math.max(0, G.harvestNext - G.time) : max;
        b.classList.add('passive');
        b.style.setProperty('--cd', on || G.harvestReady ? '0deg' : (left / max * 360) + 'deg');
        b.querySelector('span').textContent = on ? 'x2' : G.mods.silence || G.def.tutorial || G.harvestReady ? '' : Math.ceil(left);
        b.classList.toggle('ready', on);
        b.classList.toggle('armed', !!G.harvestReady && !on);
        continue;
      }
      const cd = G.abil[k], max = HX.ABILITIES[k].cd * G.B.abilCd;
      b.style.setProperty('--cd', cd > 0 ? (cd / max * 360) + 'deg' : '0deg');
      b.querySelector('span').textContent = cd > 0 ? Math.ceil(cd) : '';
      b.classList.toggle('ready', cd <= 0 && !G.mods.silence);
      b.classList.toggle('armed', V().castMode === k);
    }
    if (!$('pop').classList.contains('hidden')) P.popRefresh();
    if (!$('tpanel').classList.contains('hidden')) P.panel(force);
  };

  P.abHint = function (k) {
    const el = $('abHint');
    if (!k) { el.classList.add('hidden'); return; }
    const G = P.G, A = HX.ABILITIES[k], cd = A.passive ? (G ? E().harvestCd(G) : A.cd) : G ? A.cd * G.B.abilCd : A.cd;
    el.innerHTML = A.passive ? `<b class="${k}">${t('a.' + k)}</b><span>${t('ad.harvestp', { d: Math.round(G ? E().harvestDur(G) : A.dur), c: Math.round(cd) })}</span><small>${t('passive')}</small>` : `<b class="${k}">${t('a.' + k)}</b><span>${t('ad.' + k)}</span><small>${Math.round(cd)} s</small>`;
    el.classList.remove('hidden');
  };

  P.tap = function (x, y) {
    const G = P.G;
    if (!G || G.over || P.tipOpen) return;
    if (HX.Onboard.active && HX.Onboard.step === 0) return;
    if (P.tileSel) {
      const id = P.tileSel, tl = G.tileInv.find(x => x.id === id);
      P.tileSel = null; $('hint').classList.add('hidden');
      if (tl && P.act('T', id, Math.floor(x), Math.floor(y))) { const n = HX.TILE_RAR[tl.r].runs; HX.Sound.play('tile'); P.toast(G.coop ? t('co.tile1') : t(n === 1 ? 'tileset1' : 'tileset', { n })); }
      else P.toast(t('tilebad'));
      P.refresh(true); return;
    }
    if (V().castMode) { const k = V().castMode; V().castMode = null; $('hint').classList.add('hidden'); P.abHint(null); P.act('c', k, x, y); P.refresh(true); HX.Onboard.on('cast'); return; }
    const c = Math.floor(x), r = Math.floor(y), key = `${c},${r}`;
    if (!HX.Onboard.allowTap(c, r)) return;
    if (G.towers[key]) { P.closeAll(); P.selTower = G.towers[key]; V().sel = [c, r]; P.panel(true); HX.Sound.play('ui'); HX.Onboard.on('panel'); return; }
    if (E().canBuild(G, c, r)) {
      if (P.popTile && P.popTile[0] === c && P.popTile[1] === r) { P.closeAll(); return; }
      P.closeAll(); P.openPop(c, r); HX.Sound.play('ui'); return;
    }
    P.closeAll();
  };

  P.foes = function () {
    const G = P.G, f = $('foes');
    if (!G) return;
    const d = G.def, share = d.mix.length ? (d.sector >= 2 ? .6 : .7) : 1, n = G.w + 1, nb = Math.ceil(n / 10) * 10;
    const row = (k, boss, sub) => `<div class="fr">${Art().enemyImg(k, 36)}<span><b>${t((boss ? 'b.' : 'e.') + k)}</b><small>${sub}</small></span></div>`;
    f.innerHTML = `<h4>${t('foes')}</h4>${row(d.main, false, Math.round(share * 100) + '%  ·  ' + t('ed.' + d.main))}${d.mix.map(k => row(k, false, Math.round((1 - share) / d.mix.length * 100) + '%  ·  ' + t('ed.' + k))).join('')}${d.boss ? row(d.boss, true, t('foes.boss', { w: nb })) : ''}`;
    f.classList.remove('hidden');
  };
  P.closeAll = function () {
    if ($('foes')) $('foes').classList.add('hidden');
    $('pop').classList.add('hidden'); $('tpanel').classList.add('hidden');
    V().sel = null; V().preview = null; P.selTower = null; P.popTile = null;
  };

  P.openPop = function (c, r) {
    P.popTile = [c, r];
    V().sel = [c, r];
    P.popKind = null;
    if (E().atLimit(P.G, P.G.deposits.has(c + ',' + r) ? 'miner' : null)) { P.toast(t('limitmsg', { n: HX.LIMIT_TOWERS })); return; }
    const pop = $('pop'), kinds = HX.TOWER_KINDS.filter(k => E().allowed(P.G, k) && !(k === 'vault' && P.G.def.tutorial) && E().canPlace(P.G, k, c, r));
    const G = P.G;
    pop.innerHTML = kinds.map(k => `<button data-k="${k}" class="${k === 'vault' && E().vaultFull(G) ? 'vfull' : ''}">${Art().towerImg(k, 1, null, 44)}<em>${t('t.' + k)}${k === 'vault' ? ` <small class="vcnt">${E().count(G, 'vault')}/${E().vaultMax(G)}</small>` : ''}</em><span class="price">${I().coin}<b></b></span><i class="ok">${I().check}</i></button>`).join('')
      + `<div class="pophint" id="popHint"></div>`
      + (G.tiles[c + ',' + r] ? (tl0 => `<div class="popinfo">${HX.tileIcon(tl0.k, tl0.r, 36)}<span><b>${t('tile.' + tl0.k)}  +${Math.round(E().tileVal(tl0) * 100)}%</b><small>${t('tiled.' + tl0.k)}  ·  ${tl0.fixed && tl0.ch === undefined ? t('tileen') : (n => t(n === 1 ? 'tileruns1' : 'tileruns', { n }))(tl0.fixed ? tl0.ch : HX.TILE_RAR[tl0.r].runs)}</small></span></div>`)(G.tiles[c + ',' + r]) : '');
    pop.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k;
      b.onpointerenter = e => { if (e.pointerType === 'mouse') P.previewKind(k, true); };
      b.onpointerdown = e => { b.dataset.pt = e.pointerType; };
      b.onclick = () => {
        if (P.popKind !== k && b.dataset.pt && b.dataset.pt !== 'mouse') { P.previewKind(k); return; }
        if (k === 'vault' && E().vaultFull(G)) { HX.Sound.play('deny'); P.toast(t('vaultmax', { n: E().vaultMax(G) })); return; }
        const tw = P.act('b', k, c, r);
        if (!tw) { HX.Sound.play('deny'); P.toast(t('notenough')); return; }
        P.closeAll();
        HX.Onboard.on('build');
      };
    });
    pop.classList.remove('hidden');
    P.popRefresh();
    if (kinds.length) P.previewKind(kinds[0], true);
    HX.Onboard.on('pop');
  };
  P.previewKind = function (k, soft) {
    if (!P.popTile) return;
    P.popKind = soft ? null : k;
    const s = E().stat(P.G, { kind: k, tier: 1, br: null });
    V().preview = s.range ? { x: P.popTile[0] + .5, y: P.popTile[1] + .5, r: s.range, col: HX.TOWERS[k].color } : null;
    $('pop').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.k === P.popKind));
    const h = $('popHint');
    if (h) h.textContent = t('td.' + k) + (P.popKind ? '  ·  ' + t('tapagain') : '');
    P.placePop();
  };
  P.popRefresh = function () {
    $('pop').querySelectorAll('[data-k]').forEach(b => {
      const cost = E().towerCost(P.G, b.dataset.k);
      b.querySelector('.price b').textContent = HX.fmt(cost);
      b.classList.toggle('poor', P.G.coins < cost);
    });
    P.placePop();
  };
  P.placePop = function () {
    if (!P.popTile) return;
    const pop = $('pop'), [sx, sy] = V().toScreen(P.popTile[0] + .5, P.popTile[1] + .5), gw = $('game').clientWidth, gh = $('game').clientHeight;
    const w = pop.offsetWidth, h = pop.offsetHeight, half = V().cam.s * .6;
    let x = sx - w / 2, y = sy + half + 8;
    if (y + h > gh - 90) y = sy - half - h - 8;
    x = Math.max(8, Math.min(gw - w - 8, x)); y = Math.max(8, Math.min(gh - h - 8, y));
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  };

  P.panel = function (force) {
    const G = P.G, tw = P.selTower;
    if (!tw || !G.towers[tw.key]) { P.closeAll(); return; }
    const s = E().stat(G, tw), T = HX.TOWERS[tw.kind];
    V().preview = s.range ? { x: tw.x, y: tw.y, r: s.range, col: T.color } : null;
    const brs = Object.keys(T.br);
    const ups = !E().canUpgrade(tw, G) ? [] : [...(E().canTier(tw, G) ? [[null, E().upgradeCost(G, tw, null)]] : []), ...(E().canBranch(tw, G) ? brs.map(b => [b, E().upgradeCost(G, tw, b)]) : [])];
    const sig = [tw.tier, tw.br, tw.target, ...ups.map(u => G.coins >= u[1]), HX.lang, tw.lvl].join('|');
    const el = $('tpanel');
    if (!force && sig === P.panelSig && !el.classList.contains('hidden')) { const k = el.querySelector('.kills'); if (k) k.textContent = tw.kind === 'miner' ? t('mined', { n: tw.earned }) : T.eco ? t(tw.kind === 'vault' ? 'earnedc' : 'earned', { n: HX.fmt(tw.earned) }) : `${tw.kills} ${t('kills')}`; const sv = el.querySelector('#tpSell em'); if (sv) sv.innerHTML = `${I().coin}${HX.fmt(E().sellValue(tw, G))}`; const xb = el.querySelector('.xpb i'); if (xb) xb.style.width = xpPct(tw) + '%'; return; }
    P.panelSig = sig;
    const statRow = tw.kind === 'clamp' ? [[t('st.dmg'), HX.fmt(Math.round(s.dmg))], [t('st.hold'), Math.min(s.hold, HX.CLAMP.max / s.rate).toFixed(1) + 's'], [t('st.every'), (1 / s.rate).toFixed(1) + 's'], [t('st.range'), s.range.toFixed(1)]] : tw.kind === 'stasis' ? [[t('st.poison'), Math.round(Math.min(s.poison || HX.POISON.max, s.dmg / 100) * 100) + '%'], [t('st.range'), s.range.toFixed(1)]].concat(s.stun ? [[t('st.stun'), (s.stun * G.B.slowDur).toFixed(1) + 's']] : []).concat(s.vuln ? [[t('st.vuln'), '+' + Math.round(s.vuln * 100) + '%']] : []) : tw.kind === 'extractor' ? [[t('st.cps'), Math.round(s.cps * 60 * HX.SECTORS[G.def.sector].reward * HX.EXTRACT[G.def.sector]) + ' / min']] : T.miner ? [[t('st.mine'), (s.mine * 60 * P.G.boost.loot).toFixed(1) + ' / min']] : T.eco ? [[t('st.yield'), Math.round(s.yield)]] : [[t('st.dmg'), Math.round(s.dmg)], [t('st.rate'), s.rate.toFixed(1) + '/s'], [t('st.range'), s.range.toFixed(1)]];
    if (s.slow) statRow.push([t('st.slow'), Math.round(s.slow * 100) + '%']);
    if (s.crit) statRow.push([t('st.crit'), Math.round(s.crit * 100) + '%']);
    const tlh = E().tileAt(G, tw.key);
    const tileH = tlh ? `<div class="tp-tile" style="--rc:${HX.TILE_RAR[tlh.r].color || '#5ef0c8'}">${HX.tileIcon(tlh.k, tlh.r, 34)}<span><b>${t('tile.' + tlh.k)}</b><small>${tlh.fixed && tlh.ch === undefined ? t('tileen') : (n => t(n === 1 ? 'tileruns1' : 'tileruns', { n }))(tlh.fixed ? tlh.ch : HX.TILE_RAR[tlh.r].runs)}</small></span><em>+${Math.round(E().tileVal(tlh) * 100)}%</em></div>` : '';
    const name = tw.br ? t('br.' + tw.br) : t('t.' + tw.kind);
    const showTarget = !T.eco && !s.nova && tw.kind !== 'stasis';
    const maxL = E().maxLvl(G, tw);
    el.innerHTML = `
      <div class="tp-lvl"><b>${t('lvlS', { n: tw.lvl })}</b><small>/ ${maxL}</small><span class="xpb"><i style="width:${xpPct(tw)}%"></i></span></div>
      <div class="tp-head"><span class="tp-ic" style="--tc:${T.color}">${Art().towerImg(tw.kind, Math.min(3, tw.tier), tw.br, 52)}<em class="tierb ${tw.tier > HX.TIER_END.at ? 'top' : tw.tier > 3 ? 'hi' : ''}" title="${t('tierN', { n: tw.tier })}">${t('tierS', { n: tw.tier })}</em></span><div><b style="color:${T.color}">${esc(name)}</b><small>${tw.br ? t('brd.' + tw.br) : t('td.' + tw.kind)}</small><small class="kills">${tw.kind === 'miner' ? t('mined', { n: tw.earned }) : T.eco ? t(tw.kind === 'vault' ? 'earnedc' : 'earned', { n: HX.fmt(tw.earned) }) : `${tw.kills} ${t('kills')}`}</small></div><button class="x" id="tpClose">${I().close}</button></div>
      <div class="tp-stats">${statRow.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
      ${s.nova && !T.eco ? `<div class="tp-note">${t('tg.nova')}</div>` : ''}${showTarget ? `<div class="tp-target">${['first', 'last', 'strong', 'weak', 'close'].map(m => `<button data-t="${m}" class="${tw.target === m ? 'on' : ''}">${t('tg.' + m)}</button>`).join('')}</div>` : ''}
      <div class="tp-up">${ups.length === 0 ? `<div class="maxed">${t('maxed')}</div>` : ups.map(([b, cost]) => `<button class="up ${G.coins < cost ? 'poor' : ''}" data-b="${b || ''}">${b ? Art().towerImg(tw.kind, 3, b, 38) : ''}<span><b>${b ? t('br.' + b) : t('upgrade')}</b><small>${b ? t('brd.' + b) : t('tierN', { n: tw.tier + 1 })}</small></span><em>${I().coin}${HX.fmt(cost)}</em></button>`).join('')}</div>
      <div class="tp-foot">${tileH}<button class="sell" id="tpSell">${t('sell')} <em>${I().coin}${HX.fmt(E().sellValue(tw, G))}</em></button></div>`;
    el.classList.remove('hidden');
    $('tpClose').onclick = () => P.closeAll();
    el.querySelectorAll('.tp-target button').forEach(b => b.onclick = () => { P.act('t', tw.key, b.dataset.t); P.panel(true); HX.Sound.play('ui'); });
    el.querySelectorAll('.up').forEach(b => b.onclick = () => { if (!P.act('u', tw.key, b.dataset.b || null)) { HX.Sound.play('deny'); P.toast(t('notenough')); return; } P.panel(true); HX.Onboard.on('upgrade'); });
    $('tpSell').onclick = () => { P.act('s', tw.key); P.closeAll(); };
    if (G.coop) HX.Coop.panel(tw, el);
  };

  function xpPct(tw) { const G = P.G; return tw.lvl >= E().maxLvl(G, tw) ? 100 : Math.min(100, tw.xp / E().need(tw.lvl) * 100); }

  P.ability = function (k) {
    const G = P.G;
    if (!G || G.over || P.tipOpen) return;
    if (G.mods.silence) return;
    if (HX.ABILITIES[k].passive) { P.abHint(k); clearTimeout(P.abT); P.abT = setTimeout(() => P.abHint(V().castMode), 2200); return; }
    if (!E().abilityReady(G, k)) { P.abHint(k); clearTimeout(P.abT); P.abT = setTimeout(() => P.abHint(V().castMode), 1600); return; }
    P.closeAll();
    if (k === 'harvest') { P.act('c', k, 0, 0); P.abHint(null); P.refresh(true); return; }
    if (V().castMode === k) { V().castMode = null; $('hint').classList.add('hidden'); P.abHint(null); P.refresh(true); return; }
    V().castMode = k;
    HX.Onboard.on('arm');
    P.abHint(k);
    $('hint').textContent = t('tapmap');
    $('hint').classList.remove('hidden');
    P.refresh(true);
  };

  P.toast = function (msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    el.style.top = `calc(26% + ${document.querySelectorAll('.toast').length * 48}px)`;
    $('game').appendChild(el);
    setTimeout(() => el.remove(), 1600);
  };
  P.banner = function (title, sub) {
    const b = $('banner');
    b.innerHTML = `<b>${esc(title)}</b><small>${esc(sub)}</small>`;
    b.classList.remove('hidden');
    clearTimeout(P.bannerT);
    P.bannerT = setTimeout(() => b.classList.add('hidden'), 2800);
  };

  function lootHtml(loot) {
    const top = [], rest = [], chip = (cls, tip, img, q) => `<div class="lt${cls ? ' ' + cls : ''}" title="${tip}">${img}<b>x${q}</b></div>`;
    for (const k in loot.cores || {}) top.push(chip('k nx', t('core.' + k), Art().coreImg(k, 40), loot.cores[k]));
    const tl = {};
    (loot.tiles || []).forEach(x => { const id = x.k + '|' + x.r; tl[id] = tl[id] || { k: x.k, r: x.r, q: 0 }; tl[id].q++; });
    Object.values(tl).sort((x, y) => y.r - x.r || y.q - x.q).forEach(x => (x.r >= 2 ? top : rest).push(chip(x.r >= 2 ? 'k' : '', t('tile.' + x.k), HX.tileIcon(x.k, x.r, 40), x.q)));
    (loot.keys || []).forEach((q, i) => { if (q) (i >= 2 ? top : rest).push(chip(i >= 2 ? 'k nx' : 'nx', t('key.' + i), Art().keyImg(i, 40), q)); });
    if (loot.void) top.push(chip('v', t('void'), Art().voidImg(40), loot.void));
    for (const b in loot.relics) top.push(chip('e', t('r.' + b), Art().relicImg(b, 40), loot.relics[b]));
    (loot.mineral || []).forEach((q, i) => { if (q) rest.push(chip('m', t('m.' + HX.MINERAL_KEYS[i]), Art().mineralImg(i, 40), q)); });
    (loot.ingot || []).forEach((q, i) => { if (q) rest.push(chip('r' + i, t('ing.' + HX.INGOT_KEYS[i]), Art().ingotImg(i, 40), q)); });
    for (const k in loot.dust) loot.dust[k].forEach((q, r) => { if (q) rest.push(chip('r' + r, HX.dustName(k, r), Art().dustImg(k, r, 40), q)); });
    const items = top.concat(rest), n = items.length;
    return n ? `<div class="loot${n > 30 ? ' dense2' : n > 12 ? ' dense' : ''}">${items.join('')}</div>` : `<p class="muted">${t('nothing')}</p>`;
  }
  HX.lootHtml = lootHtml;
  const toggle = (id, label, on) => `<label class="tg srow" id="${id}"><span>${label}</span><input type="checkbox" ${on ? 'checked' : ''}><i></i></label>`;

  P.pause = function () {
    if (P.G && P.G.coop) { if (!P.G.over && !P.paused) HX.Coop.pause(true); return; }
    if (!P.G || P.G.over || P.tipOpen) return;
    P.paused = true;
    P.closeAll();
    const ov = $('ov'), S = HX.save;
    ov.innerHTML = `<div class="card split">
      <div class="cl-l"><h2>${t('paused')}</h2>
      <h4>${t('loot')}</h4>${lootHtml(P.G.loot)}</div>
      <div class="cl-r">${toggle('pSound', t('sound'), S.sound)}${toggle('pAuto', t('o.autoCall'), S.opt.autoCall)}
      <div class="row2"><button class="btn ghost" id="pRestart">${t('restart')}</button><button class="btn ghost danger" id="pQuit">${t('quit')}</button></div>
      <button class="btn primary big" id="pResume">${I().play} ${t('resume')}</button></div></div>`;
    ov.classList.remove('hidden');
    $('pResume').onclick = P.resume;
    $('pRestart').onclick = async () => { if (P.starting) return; P.G = null; await P.start(P.opt.idx, P.opt); if (!P.G) P.exit(); };
    if (P.opt.duel) $('pRestart').classList.add('hidden');
    $('pQuit').onclick = () => HX.UI.confirm(t('quitq'), () => { P.G.over = 'lose'; P.G.quit = true; P.finish(); });
    $('pSound').querySelector('input').onchange = e => { S.sound = e.target.checked; HX.Sound.on = S.sound; HX.Meta.save(S); };
    $('pAuto').querySelector('input').onchange = e => { S.opt.autoCall = e.target.checked; P.act('a', S.opt.autoCall); HX.Meta.save(S); };
  };
  P.resume = function () { if (P.G && P.G.coop) { HX.Coop.pause(false); return; } P.paused = false; $('ov').classList.add('hidden'); P.last = performance.now(); };

  P.finish = async function () {
    const G = P.G;
    if (!G || P.finished === G) return;
    P.finished = G;
    if (G.coop) return HX.Coop.finish(G);
    P.closeAll();
    $('tip').classList.add('hidden'); P.tipOpen = false;
    const ov = $('ov');
    ov.innerHTML = `<div class="spinwrap"><div class="spin"></div></div>`;
    ov.classList.remove('hidden');
    P.sync();
    const fin = P.sendChunk(G, G.step, !!G.quit, true);
    let res;
    for (;;) {
      res = await Promise.race([fin, new Promise(z => setTimeout(() => z({ error: 'timeout' }), 30000))]);
      if (P.G !== G) return;
      if (res && !res.error && res.done) break;
      if (res && (!res.error || ['chunk', 'log', 'version'].includes(res.error))) { const c = await HX.Online.call('close', { id: G.run }); if (P.G !== G) return; if (c && !c.error && c.done && c.result) { res = c; break; } }
      const slow = !res || res.error === 'timeout';
      ov.innerHTML = `<div class="card result lose"><h2>${t(slow ? 'err.slowT' : 'err.title')}</h2><p class="muted">${t(slow ? 'err.slow' : 'err.back')}</p><div class="row2">${slow ? `<button class="btn ghost" id="rLeave">${t('err.leave')}</button><button class="btn primary" id="rRetry">${t('err.retry')}</button>` : `<span></span><button class="btn primary" id="rCont">${t('continue')}</button>`}</div></div>`;
      HX.Sound.play('deny');
      if (!slow) { $('rCont').onclick = () => { P.exit(); HX.UI.show('sectors'); }; return; }
      const go = await new Promise(z => { $('rRetry').onclick = () => z(true); $('rLeave').onclick = () => z(false); });
      if (P.G !== G) return;
      if (!go) { fin.then(r => { if (r && !r.error && r.done) { HX.Sound.play('reward'); HX.UI.flash(t('err.late')); } }); P.exit(); HX.UI.show('sectors'); return; }
      ov.innerHTML = `<div class="spinwrap"><div class="spin"></div></div>`;
    }
    const rk = G.ranked && !P.opt.duel ? G.ranked : null, r = res.result;
    HX.Sound.play(r.win ? 'win' : 'lose');
    if (!G.stuckSeen && !P.opt.duel && HX.Stuck) { G.stuckSeen = true; HX.Stuck.note(G, r.win); }
    const stuck = !r.win && !G.quit && !P.opt.duel && HX.Stuck && HX.Stuck.counts(G) && HX.Stuck.streak(G) >= 2;
    const title = rk ? t('rk.over') : G.quit ? t('quitT') : G.def.tutorial ? (r.win ? t('tutdone') : t('lose')) : G.endless ? t('endlessover') : r.win ? t('win') : t('lose');
    const rec = HX.Meta.rec(HX.save, G.def.id);
    const objs = rk ? `<div class="rscore"><span><small>${t('rk.score')}</small><b>${HX.fmt(res.ranked.score)}</b></span><span><small>${t('rk.rank')}</small><b>#${res.rank}</b></span>${res.best === res.ranked.score && res.ranked.score > 0 ? `<em>${I().star} ${t('rk.best')}</em>` : ''}</div>` : G.def.tutorial || G.endless ? '' : `<div class="robj">${[t('obj.0', { n: G.maxW }), t('obj.1'), t('obj.2', { n: G.bossTotal })].map((x, i) => `<div class="${r.obj[i] ? 'ok' : rec.obj[i] ? 'had' : ''}"><i>${r.obj[i] || rec.obj[i] ? I().star : I().starO}</i><span>${x}</span></div>`).join('')}</div>`;
    ov.innerHTML = `<div class="card result split ${r.win ? 'win' : 'lose'}">
      <div class="cl-l"><small class="rlvl">${rk ? t('ev.' + rk.kind) + '  ·  ' + t('mode.' + rk.mode) + '  ·  ' : ''}${G.def.id}  ${t('lv.' + G.def.id)}${G.endless && !rk ? '  ·  ' + t('endless') : ''}</small>
      <h2>${title}</h2>
      ${objs}
      ${r.fixed ? `<p class="rfix">${I().check}<span>${t('rs.fixed')}</span></p>` : ''}
      <div class="rstats"><div><small>${t('wave')}</small><b>${r.waves}</b></div><div><small>${t('lives')}</small><b>${Math.ceil(G.lives)} / ${G.maxLives}</b></div><div><small>${t('killsT')}</small><b>${HX.fmt(G.kills)}</b></div></div>
      ${(r.badges || []).map(([th, v]) => `<div class="badgeget">${I().trophy}<span><b>${t('badge', { n: th })}</b><small>+${v} ${t('void')}</small></span></div>`).join('')}
      <div class="credits">${I().credit}<b>+${HX.fmt(r.credits)}</b>${r.first ? `<small>${t('firstclear')}</small>` : ''}${r.evx ? `<small class="ns">${t('ev.firstx', { n: r.evx })}</small>` : ''}${r.newStars ? `<small class="ns">${t('newstars', { n: r.newStars })}</small>` : ''}${G.exCredits >= 1 ? `<small class="exs" data-n="${Math.round(G.exCredits * HX.Meta.buffs(HX.save).credits * (G.boost.credits || 1))}">${Art().towerImg('extractor', 1, null, 22)}<span>${t('exearned', { n: HX.fmt(Math.round(G.exCredits * HX.Meta.buffs(HX.save).credits * (G.boost.credits || 1))) })}</span></small>` : ''}</div>
      <h4 class="rloot">${t('loot')}</h4>${lootHtml(r.loot)}</div>
      <div class="cl-r">${P.opt.duel ? HX.Community.resultHtml(res.duel) : ''}${P.dmgBtn(G)}
      ${G.def.tutorial || P.opt.duel || (!r.credits && lootHtml(r.loot).includes('class="muted"')) || !(HX.save.gems.credits + HX.save.gems.loot) ? '' : `<div class="gems">${['credits', 'loot'].map(k => `<button class="gemb" id="gem_${k}" ${HX.save.gems[k] ? '' : 'disabled'}>${Art().gemImg(k, 34)}<span><b>${t('gem.' + k)}</b><small>${t('gemhave', { n: HX.save.gems[k] })}</small></span></button>`).join('')}</div>`}
      ${stuck ? HX.Stuck.btn(G) : !r.win && !G.quit && !P.opt.duel ? `<button class="rguide" id="rGuideBtn"><i>${I().help}</i><span><b>${t('rg.title')}</b><small>${t('rg.sub')}</small></span><i class="go">${I().back}</i></button>` : ''}
      <div class="row2"><button class="btn ghost" id="rReplay">${t('replay')}</button><button class="btn primary" id="rCont">${t('continue')}</button></div></div></div>`;
    if ($('rGuideBtn')) $('rGuideBtn').onclick = P.guideOpen;
    if ($('rStuckBtn')) $('rStuckBtn').onclick = () => HX.Stuck.open(G);
    if (P.opt.sandbox) $('rReplay').textContent = t('sb.again');
    $('rReplay').onclick = async () => { if (HX.Online.update) { P.exit(); return; } if (P.starting) return; P.G = null; await P.start(P.opt.idx, P.opt); if (!P.G) P.exit(); };
    if (P.opt.duel) { $('rReplay').classList.add('hidden'); HX.Community.duels = null; HX.Community.sub = 'duels'; }
    ['credits', 'loot'].forEach(k => { const b = $('gem_' + k); if (b) b.onclick = async () => { b.disabled = true; const x = await HX.Online.call('gem', { kind: k }); if (x.error) { b.disabled = false; return; } HX.Sound.play('relic'); b.classList.add('used'); b.querySelector('small').textContent = t('gemused'); if (k === 'credits') { ov.querySelector('.credits b').textContent = '+' + HX.fmt(r.credits * 2); const ex = ov.querySelector('.exs'); if (ex && ex.dataset.n) ex.lastChild.textContent = t('exearned', { n: HX.fmt(+ex.dataset.n * 2) }); } else ov.querySelector('.cl-l .loot').querySelectorAll('.lt:not(.nx) b').forEach(z => { z.textContent = 'x' + (+z.textContent.slice(1) * 2); }); }; });
    $('rCont').onclick = () => { P.exit(); if (rk) HX.UI.show('events'); };
  };
  P.guideOpen = function () {
    if ($('rGuide')) return;
    HX.Sound.play('open');
    const d = document.createElement('div');
    d.id = 'rGuide';
    d.innerHTML = `<div class="rg-h"><button class="btn ghost" id="rgBack">${I().back} ${t('rg.back')}</button><h2>${t('guide')}</h2></div><div class="rg-b" tabindex="0">${HX.UI.guideHtml()}</div>`;
    document.body.appendChild(d);
    $('rgBack').onclick = P.guideClose;
    d.querySelector('.rg-b').focus();
  };
  P.guideClose = function () {
    const d = $('rGuide');
    if (!d) return;
    d.remove();
    HX.Sound.play('close');
    if ($('rGuideBtn')) $('rGuideBtn').focus();
  };
  P.dmgBtn = function (G) {
    const h = P.dmgHtml(G);
    if (!h) return '';
    setTimeout(() => { const b = $('rDmg'); if (b) b.onclick = () => { HX.Sound.play('ui'); const p = $('rDmgP'); p.classList.toggle('hidden'); b.classList.toggle('on', !p.classList.contains('hidden')); }; }, 0);
    return `<button class="btn ghost dmgbtn" id="rDmg">${HX.EFFI.dmg}${t('dmg.btn')}</button><div class="dmgpanel hidden" id="rDmgP">${h}</div>`;
  };
  P.dmgHtml = function (G) {
    const rows = (src) => { const tot = Object.values(src).reduce((a, b) => a + b, 0); if (tot < 1) return ''; return Object.entries(src).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const col = HX.TOWERS[k] ? HX.TOWERS[k].color : '#ffd23f', pct = v / tot * 100; return `<div class="dmr"><span class="dmi">${HX.TOWERS[k] ? Art().towerImg(k, 1, null, 26) : I().barrage}</span><span class="dmb"><i style="width:${pct.toFixed(1)}%;background:${col}"></i></span><b>${pct < 1 ? '<1' : Math.round(pct)}%</b><small>${HX.fmt(Math.round(v))}</small></div>`; }).join(''); };
    const all = rows(G.dmgBy || {}), boss = rows(G.dmgBoss || {});
    if (!all) return '';
    return `<div class="dmg"><h4>${t('dmg.title')}</h4>${all}${boss ? `<h4 class="dmh">${t('dmg.boss')}</h4>${boss}` : ''}</div>`;
  };
  P.exit = function () {
    if (P.G && P.G.coop) HX.Coop.exit();
    if ($('rGuide')) $('rGuide').remove();
    P.G = null;
    if (HX.Online.update) { HX.Online.applyUpdate(); return; }
    if (HX.Online.reloadAfter) { location.reload(); return; }
    $('ov').classList.add('hidden');
    $('game').classList.add('hidden');
    document.body.classList.remove('ingame');
    if (history.state && history.state.hxRun) { P.skipPop = true; history.back(); }
    HX.UI.show(HX.UI.tab || 'sectors');
  };

  P.key = function (e) {
    if (!P.G || !document.body.classList.contains('ingame')) return;
    if ($('rGuide')) { if (e.key === 'Escape') P.guideClose(); return; }
    if (e.repeat) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
    const kb = (HX.save && HX.save.opt.keys) || {}, key = HX.keyOf(e);
    for (const ab of Object.keys(HX.KEYBIND)) if ((kb[ab] || HX.KEYBIND[ab]).includes(key)) { e.preventDefault(); P.ability(ab); return; }
    if (e.key === 'p' || e.key === 'P') { if (P.tipOpen) return; P.paused ? P.resume() : P.pause(); }
    else if (e.key === 'Escape') { if (!P.cancelPick()) P.closeAll(); }
    else if (e.key === 'f' || e.key === 'F') P.cycleSpeed();
    else if (e.key === 'n' || e.key === 'N') $('bNext').click();
  };

  HX.Play = P;
})();
