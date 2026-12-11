var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const U = { tab: 'sectors', view: null };
  const t = (k, v) => HX.t(k, v), I = () => HX.I, Art = () => HX.Art, M = () => HX.Meta;
  const $ = id => document.getElementById(id);
  const S = () => HX.save;
  const RK = ['c', 'r', 'v'];
  const TABS = [['sectors', 'map'], ['research', 'lab'], ['chests', 'chest'], ['events', 'trophy'], ['mats', 'bag'], ['community', 'people'], ['player', 'user']];
  const pct = x => (x * 100 >= 1 ? +(x * 100).toFixed(1) : +(x * 100).toFixed(2)) + '%';
  const toggle = (attr, label, on) => `<label class="tg srow" ${attr}><span>${label}</span><input type="checkbox" ${on ? 'checked' : ''}><i></i></label>`;

  U.mount = function () {
    $('app').innerHTML = `
      <nav id="nav"><div class="rail-brand">${HX.appIcon}</div>${TABS.map(([k, ic]) => `<button data-tab="${k}">${I()[ic]}<span data-t="tab.${k}"></span></button>`).join('')}${window.hxDesktop ? `<button id="navQuit" class="navquit">${I().power}<span data-t="dk.tab"></span></button>` : ''}</nav>
      <section class="page"><header class="top"><h1 id="pageTitle"></h1><div class="wallet"><span class="cxpill hidden" id="cxpill"></span><button class="spill" id="spill"></button><span class="apill hidden" id="apill"><button class="ao" id="apOpen"><i class="aph">${I().phone}</i><span></span><small></small></button><button class="ax" id="apX">${I().close}</button></span><button class="sbpill hidden" id="sbpill">${I().flask}<span></span></button><button class="bell exp" id="expT">${I().flask}</button><button class="bell fsbtn hidden" id="fsBtn">${I().fit}</button><button class="bell" id="report" title="">${I().chat}</button><button class="bell" id="bell">${I().bell}<i id="bellN" class="hidden"></i></button><span class="chip cr">${I().credit}<b id="wCredits"></b></span></div></header><main id="screen"></main></section>
      <div class="sheet-wrap hidden" id="sheetWrap"><div class="sheet" id="sheet"></div></div>`;
    const rot = document.createElement('div');
    rot.id = 'rotate';
    rot.innerHTML = `<svg viewBox="-30 -30 60 60" class="rot-ic" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="-11" y="-19" width="22" height="38" rx="4"/><path d="M-3 14 H3"/></svg><b></b><small></small>`;
    document.body.appendChild(rot);
    $('nav').querySelectorAll('button[data-tab]').forEach(b => b.onclick = () => { HX.Sound.play('tab'); U.show(b.dataset.tab); });
    if ($('navQuit')) $('navQuit').onclick = () => { HX.Sound.play('ui'); U.quitAsk(); };
    $('sheetWrap').onclick = e => { if (e.target.id === 'sheetWrap') U.closeSheet(); };
    $('bell').onclick = () => { HX.Sound.play('ui'); U.notesSheet(); };
    $('report').onclick = () => { HX.Sound.play('ui'); U.reportSheet(); };
    if (HX.Fs) HX.Fs.bind($('fsBtn'));
    $('apOpen').onclick = () => { HX.Sound.play('ui'); U.appPromo(); };
    $('spill').onclick = () => { HX.Sound.play('ui'); U.surgeSheet(); };
    U.surgePill(); setInterval(U.surgePill, 30000);
    $('apX').onclick = () => { const s = S(); s.seen.apromo = true; M().save(s); HX.Sound.play('ui'); U.wallet(); };
    $('sbpill').onclick = () => { HX.Sound.play('ui'); U.sandboxSheet(); };
    $('expT').onclick = () => { const s = S(); if (!U.expOk()) return; s.opt.xp = !s.opt.xp; M().save(s); HX.Sound.play('ui'); U.flash(t(s.opt.xp ? 'exp.on' : 'exp.off')); U.wallet(); if (U.tab === 'sectors') U.show('sectors'); };
    window.addEventListener('resize', () => { clearTimeout(U.rt); U.rt = setTimeout(() => { if (!document.body.classList.contains('ingame') && (U.tab === 'sectors' || U.tab === 'research')) U.show(U.tab); }, 150); });
  };

  U.wallet = function () {
    const cr = S().credits, short = innerWidth < 520 && cr >= 1e5, u = cr >= 1e12 ? [1e12, 'T'] : cr >= 1e9 ? [1e9, 'B'] : cr >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
    $('report').classList.toggle('pin', U.rvShow());
    $('expT').classList.toggle('hidden', !U.expOk()); $('sbpill').classList.toggle('hidden', !U.expOn()); $('sbpill').querySelector('span').textContent = t('sb.pill'); $('expT').classList.toggle('on', U.expOn()); $('expT').title = t('exp.title');
    const ap = $('apill'), desk = !window.hxDesktop && !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    ap.classList.toggle('hidden', !(desk && HX.ready && !S().seen.apromo));
    ap.querySelector('.ao span').textContent = t('ap.pill'); ap.querySelector('.ao small').textContent = t('ap.new');
    $('wCredits').textContent = short ? +(cr / u[0]).toPrecision(3) + u[1] : HX.fmt(cr);
    $('nav').querySelectorAll('[data-t]').forEach(s => s.textContent = t(s.dataset.t));
    $('pageTitle').textContent = t('tab.' + U.tab);
    if ($('rotate')) { $('rotate').querySelector('b').textContent = t('rot.t'); $('rotate').querySelector('small').textContent = t('rot.d'); }
    document.documentElement.lang = HX.lang;
    document.body.classList.toggle('nomotion', !S().opt.motion);
    const N = U.notes(), unread = HX.Online.inbox.filter(m => !m.read).length, bn = unread + (N.fresh ? 1 : 0);
    $('bellN').textContent = bn; $('bellN').classList.toggle('hidden', !bn);
    $('nav').querySelector('[data-tab="player"]').classList.toggle('pin', U.rpNew());
    $('nav').querySelector('[data-tab="research"]').classList.toggle('pin', N.research > 0);
    $('nav').querySelector('[data-tab="events"]').classList.toggle('pin', N.daily > 0);
    const C = HX.Community, exp = true, cb = $('nav').querySelector('[data-tab="community"]');
    cb.classList.toggle('hidden', !exp);
    cb.classList.toggle('pin', C.todo() + C.mentions() > 0);
    if (exp && !C.tried && HX.Online.signedIn()) { C.tried = true; C.loadDuels(); }
  };

  U.show = function (tab) {
    if (U.kbWait) { window.removeEventListener('keydown', U.kbWait, true); U.kbWait = null; }
    U.tab = tab;
    HX.Sound.mood('menu');
    $('nav').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    U.wallet();
    const sc = $('screen');
    sc.className = 'screen s-' + tab;
    if (tab === 'sectors') U.sectorsExp(sc);
    else if (tab === 'research') U.research(sc);
    else if (tab === 'mats') U.inventory(sc);
    else if (tab === 'chests') U.chests(sc);
    else if (tab === 'events') U.events(sc);
    else if (tab === 'community') HX.Community.show(sc);
    else U.player(sc);
    U.intro(tab);
  };

  function hexPts(x, y, r) { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; p.push((x + Math.cos(a) * r).toFixed(1) + ',' + (y + Math.sin(a) * r).toFixed(1)); } return p.join(' '); }
  const icon = (svg, x, y, sz, cls = '') => `<g transform="translate(${x - sz / 2},${y - sz / 2})" class="${cls}">${svg.replace('class="si"', `width="${sz}" height="${sz}"`)}</g>`;

  U.boostVal = bo => (bo.kind && bo.kind !== 'credits') ? bo[bo.kind] : bo.credits;
  U.boostIcon = (bo, L) => bo.kind === 'dust' ? Art().dustImg(L.main, 1, 30) : bo.kind === 'mineral' ? Art().mineralImg(Math.max(0, L.sector - 1), 30) : I().credit;
  U.modsHtml = mods => Object.keys(mods).filter(k => k !== 'threat').map(k => `<span title="${t('modd.' + k)}">${t('mod.' + k)}</span>`).join('');
  U.expOk = () => HX.role(S(), 'exp') || HX.Online.isAdmin();
  U.expOn = () => !!S().opt.xp && U.expOk();
  U.sectorsExp = function (sc) {
    const s = S(), COL = ['#3dff9a', '#35e0ff', '#a78bff', '#ff9a3c', '#ff4fa3', '#ffd23f', '#ff5a5a'];
    const CEN = [[0, 0], [620, -260], [1120, 330], [620, 900], [-60, 1020], [-560, 520], [-800, -140]];
    const pos = [], secs = [];
    HX.SECTORS.forEach((sx, si) => {
      if (sx.exp && !U.expOn()) return;
      const lv = HX.LEVELS.filter(L => L.sector === si), [cx, cy] = CEN[si];
      const open = M().unlocked(s, HX.LEVELS.indexOf(lv[0]));
      secs.push({ si, cx, cy, open, n: lv.length });
      const prev = CEN[si - 1], next = HX.SECTORS[si + 1] && (!HX.SECTORS[si + 1].exp || U.expOn()) ? CEN[si + 1] : null, into = prev ? Math.atan2(prev[1] - cy, prev[0] - cx) : Math.PI * .8, out = next ? Math.atan2(next[1] - cy, next[0] - cx) : into + Math.PI;
      let span = ((out - into) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (span < Math.PI) span -= Math.PI * 2; if (Math.abs(span) < .5) span = Math.PI * 1.6;
      const n = lv.length, a0r = into + span / (n + 1) * .6, step = (span - span / (n + 1) * 1.2) / Math.max(1, n - 1);
      lv.forEach((L, k) => { const a = a0r + step * k, r = 205; pos.push({ L, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, si }); });
    });
    const xs = pos.map(p => p.x), ys = pos.map(p => p.y), pad = 260;
    const X0 = Math.min(...xs) - pad, Y0 = Math.min(...ys) - pad, WW = Math.max(...xs) - X0 + pad, HH = Math.max(...ys) - Y0 + pad;
    let g = '', cur = null;
    const rnd = (() => { let q = 11; return () => (q = q * 16807 % 2147483647) / 2147483647; })();
    for (let i = 0; i < 260; i++) g += `<circle cx="${(X0 + rnd() * WW).toFixed(0)}" cy="${(Y0 + rnd() * HH).toFixed(0)}" r="${(rnd() * 1.8 + .4).toFixed(1)}" class="xstar" style="opacity:${(.2 + rnd() * .6).toFixed(2)}"/>`;
    for (const z of secs) g += `<circle cx="${z.cx}" cy="${z.cy}" r="330" class="xzone ${z.open ? '' : 'off'}" style="--c:${COL[z.si]}"/><circle cx="${z.cx}" cy="${z.cy}" r="250" class="xring ${z.open ? '' : 'off'}" style="--c:${COL[z.si]}"/>`;
    for (let i = 1; i < pos.length; i++) {
      const a = pos[i - 1], b = pos[i], cross = a.si !== b.si, mx = (a.x + b.x) / 2 + (b.y - a.y) * (cross ? .25 : .18), my = (a.y + b.y) / 2 - (b.x - a.x) * (cross ? .25 : .18);
      const on = M().unlocked(s, HX.LEVELS.indexOf(b.L));
      g += `<path d="M${a.x.toFixed(0)},${a.y.toFixed(0)} Q${mx.toFixed(0)},${my.toFixed(0)} ${b.x.toFixed(0)},${b.y.toFixed(0)}" class="xlink ${cross ? 'cross' : ''} ${on ? 'on' : ''}" style="--c:${COL[b.si]}"/>`;
    }
    for (const z of secs) {
      const lv = HX.LEVELS.filter(L => L.sector === z.si), stars = HX.SECTORS[z.si].exp ? t('exp.title') : z.si ? t('sstars', { a: M().sectorStars(s, z.si), b: lv.length * 3 }) : t('tutwaves', { n: '8-10' });
      g += `<text x="${z.cx}" y="${z.cy - 26}" class="xsl" style="--c:${COL[z.si]}">${z.si ? t('sectorN', { n: z.si }) : t('tutorial')}</text><text x="${z.cx}" y="${z.cy + 14}" class="xsn ${z.open ? '' : 'dim'}">${t('sector' + z.si + '.name')}</text><text x="${z.cx}" y="${z.cy + 44}" class="xss">${z.open ? stars : t('locked')}</text>`;
    }
    for (const p of pos) {
      const { L, x, y, si } = p, i = HX.LEVELS.indexOf(L), rec = M().rec(s, L.id), open = M().unlocked(s, i), done = M().cleared(s, L);
      const isCur = open && (L.tutorial ? !done : rec.stars < 3) && !cur, r = L.tutorial ? 40 : L.exp ? 62 : 46;
      if (isCur) cur = [x, y];
      g += `<g class="xlv lvn ${open ? 'open' : 'locked'} ${isCur ? 'cur' : ''}" data-i="${i}" style="--c:${COL[si]}">`;
      if (isCur) g += `<circle cx="${x}" cy="${y}" r="${r + 26}" class="xhalo"/>`;
      g += `<polygon points="${hexPts(x, y, r)}" class="xhx ${rec.stars === 3 || (L.tutorial && done) ? 'full' : ''}"/>`;
      if (!open) g += icon(I().lock, x, y, 24, 'lk');
      else if (L.tutorial) { const k = L.towers[L.towers.length - 1]; g += `<image href="${Art().url(`t-${k}-1-null`, 46, c => Art().tower(c, k, 1, null), 1.4)}" x="${x - 23}" y="${y - 23}" width="46" height="46"/>`; }
      else { const z = L.exp ? 68 : 50; g += `<image href="${Art().url('e-' + L.main, z, c => Art().enemy(c, L.main), 2)}" x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}"/>`; }
      g += `<text x="${x}" y="${y - r - 12}" class="xid">${L.id}</text>`;
      if (L.tutorial) { if (done) g += icon(I().check, x, y + r + 16, 22, 'son'); }
      else for (let k = 0; k < 3; k++) g += icon(I().star, x - 22 + k * 22, y + r + 16, 19, rec.obj[k] ? 'son' : 'soff');
      if (L.id === HX.CLAMP.level && U.expOn()) g += `<g class="xnewt ${done ? 'got' : ''}"><title>${t(done ? 'cl.got' : 'cl.lock', { l: L.id })}</title><rect x="${x - r - 70}" y="${y - 27}" width="54" height="54" rx="14" style="--c:${HX.TOWERS.clamp.color}"/><image href="${Art().url('t-clamp-1-null', 46, c => Art().tower(c, 'clamp', 1, null), 1.4)}" x="${x - r - 64}" y="${y - 21}" width="42" height="42"/></g>`;
      const bo = M().boostFor(s, L);
      if (bo) g += `<circle cx="${x}" cy="${y}" r="${r + 12}" class="boostring k-${bo.kind || 'credits'}"/><g transform="translate(${x + r - 6},${y - r - 18})"><rect width="64" height="28" rx="8" class="boosttag k-${bo.kind || 'credits'}"/><text x="32" y="20" class="bt sm">x${U.boostVal(bo).toFixed(1)}</text></g>`;
      g += '</g>';
    }
    {
      const cur = HX.Ranked.current(), MX = CEN.slice(0, 6).reduce((a, c) => a + c[0], 0) / 6, MY = CEN.slice(0, 6).reduce((a, c) => a + c[1], 0) / 6;
      const rock = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 158 + Math.sin(i * 2.7) * 16 + Math.cos(i * 1.3) * 10; rock.push((MX + Math.cos(a) * r).toFixed(0) + ',' + (MY + Math.sin(a) * r * .82).toFixed(0)); }
      g = g.replace('<path ', `<defs><linearGradient id="mtail" x1="1" y1=".5" x2="0" y2=".5"><stop offset="0" stop-color="#ffb84d" stop-opacity=".55"/><stop offset=".5" stop-color="#ff4fd8" stop-opacity=".22"/><stop offset="1" stop-color="#7a5cff" stop-opacity="0"/></linearGradient><radialGradient id="mrock" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#5b4a8a"/><stop offset=".55" stop-color="#2a2150"/><stop offset="1" stop-color="#130f2a"/></radialGradient><radialGradient id="mglow"><stop offset="0" stop-color="#ffb84d" stop-opacity=".35"/><stop offset="1" stop-color="#ff4fd8" stop-opacity="0"/></radialGradient></defs>
        <path d="M${MX + 40},${MY + 110} Q${MX - 260},${MY + 60} ${MX - 470},${MY - 20} Q${MX - 270},${MY - 60} ${MX + 30},${MY - 120} Z" fill="url(#mtail)" class="mtail"/>
        <circle cx="${MX}" cy="${MY}" r="250" fill="url(#mglow)"/>
        <g class="mbody"><polygon points="${rock.join(' ')}" fill="url(#mrock)" stroke="#ffb84d" stroke-width="3" class="mrock"/>
        ${[[-118, -36, 14], [112, 50, 12], [20, -96, 10], [-30, 92, 9]].map(([x, y, r]) => `<circle cx="${MX + x}" cy="${MY + y}" r="${r}" fill="#0f0b22" opacity=".55"/>`).join('')}</g>
        ${Array.from({ length: 10 }, (_, i) => `<circle cx="${MX - 140 - i * 34}" cy="${MY + (i % 3 - 1) * 26}" r="${3 + (i % 3)}" class="mspark" style="animation-delay:${(i * .23).toFixed(2)}s"/>`).join('')}
        <text x="${MX}" y="${MY - 160}" class="xsl" style="--c:#ffb84d">${t('tab.events')}</text>
        ${[['daily', cur.daily, -74, '#35e0ff'], ['weekly', cur.weekly, 74, '#a78bff']].map(([kind, base, dx, col]) => { const ev = HX.Ranked.board(base + ':h'), x = MX + dx, y = MY - 10; return `<g class="xlv xev open" data-ev="${base}" style="--c:${col}"><circle cx="${x}" cy="${y}" r="46" class="xevglow"/><polygon points="${hexPts(x, y, 38)}" class="xhx"/><image href="${Art().url('e-' + HX.LEVELS.find(L => L.id === ev.level).main, 44, c => Art().enemy(c, HX.LEVELS.find(L => L.id === ev.level).main), 2)}" x="${x - 21}" y="${y - 21}" width="42" height="42"/><text x="${x}" y="${y + 66}" class="xid xevt">${t('ev.' + kind)}</text>${!(s.evDone || {})[base] ? `<circle cx="${x}" cy="${y}" r="50" class="boostring k-credits"/><g transform="translate(${x - 30},${y - 74})"><rect width="60" height="26" rx="8" class="boosttag k-credits"/><text x="30" y="19" class="bt sm">x${HX.EV_FIRST}</text></g>` : ''}</g>`; }).join('')}
        <path `);
    }
    for (let i = 0; i < 3; i++) g += `<line x1="${X0 + WW * (.15 + i * .3)}" y1="${Y0 + 40}" x2="${X0 + WW * (.15 + i * .3) - 260}" y2="${Y0 + 220}" class="shoot" style="animation-delay:${i * 4.3}s"/>`;
    sc.innerHTML = `<div class="xmap" id="xmap"><div class="xplane" id="xplane"><svg width="${WW}" height="${HH}" viewBox="${X0} ${Y0} ${WW} ${HH}">${g}</svg></div></div>`;
    const box = $('xmap'), plane = $('xplane'), view = U.xview || (U.xview = { x: 0, y: 0, z: 0 });
    const zmin = () => Math.max(.3, Math.min(box.clientWidth / WW, box.clientHeight / HH) * .95), zmax = 1.4;
    const clamp = () => { const w = box.clientWidth, h = box.clientHeight, m = 120; view.z = Math.max(zmin(), Math.min(zmax, view.z)); const pw = WW * view.z, ph = HH * view.z; view.x = pw < w ? (w - pw) / 2 : Math.min(m, Math.max(w - pw - m, view.x)); view.y = ph < h ? (h - ph) / 2 : Math.min(m, Math.max(h - ph - m, view.y)); };
    const apply = () => { clamp(); plane.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; };
    const focus = (px, py, z) => { view.z = z; view.x = box.clientWidth / 2 - (px - X0) * z; view.y = box.clientHeight / 2 - (py - Y0) * z; apply(); };
    if (!view.z) { const c = cur || [pos[0].x, pos[0].y]; focus(c[0], c[1], Math.min(1, Math.max(zmin(), .8))); } else apply();
    const pts = new Map(); let start = null, pinch = null, moved = false;
    const zoomAt = (sx, sy, f) => { const z = Math.max(zmin(), Math.min(zmax, view.z * f)); view.x = sx - (sx - view.x) * z / view.z; view.y = sy - (sy - view.y) * z / view.z; view.z = z; apply(); };
    box.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); start = [e.clientX, e.clientY]; moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    box.onpointermove = e => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = box.getBoundingClientRect(); zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, d / pinch); pinch = d; moved = true; return; }
      if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) moved = true;
      if (moved) { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); view.x += e.clientX - prev[0]; view.y += e.clientY - prev[1]; apply(); }
    };
    box.onpointerup = box.onpointercancel = e => { pts.delete(e.pointerId); };
    box.onwheel = e => { e.preventDefault(); const r = box.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.pow(1.0015, -e.deltaY)); };
    box.querySelectorAll('.lvn').forEach(gn => gn.onclick = () => { if (moved) return; HX.Sound.play('ui'); const i = +gn.dataset.i; if (!M().unlocked(S(), i)) { U.flash(t('locked')); return; } U.levelSheet(i); });
    box.querySelectorAll('.xev').forEach(gn => gn.onclick = () => { if (moved) return; HX.Sound.play('ui'); U.eventSheet(gn.dataset.ev); });
  };
  U.keysHtml = (p, sz = 22) => p ? `<span class="brw">${p.map(([k, q]) => `<span>${Art().keyImg(k, sz)}${q > 1 ? `<b>x${q}</b>` : ''}</span>`).join('')}</span>` : '';
  U.prizeFor = (kind, rank) => rank <= 5 ? HX.EV_PRIZE[kind][rank - 1] : (HX.EV_REST[kind] || null);
  U.infoBtn = sec => `<button class="ibtn" data-guide="${sec}" title="${t('guide')}">i</button>`;
  U.openGuide = sec => { HX.Sound.play('ui'); U.closeSheet && document.getElementById('sheetWrap') && !document.getElementById('sheetWrap').classList.contains('hidden') && U.closeSheet(); U.sub = 'guide'; U.show('player'); requestAnimationFrame(() => { const el = document.getElementById('g-' + sec); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } }); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-guide]'); if (b) { e.stopPropagation(); U.openGuide(b.dataset.guide); } }, true);
  U.prizeHtml = kind => `<div class="prz"><h5>${I().trophy} ${t(kind === 'global' ? 'ev.prg' : 'ev.pre')}</h5><div class="pzs">${HX.EV_PRIZE[kind].map((p, i) => `<div class="pz p${i + 1}"><em>#${i + 1}</em>${p.map(([k, q]) => `<span>${Art().keyImg(k, 24)}${q > 1 ? `<b>x${q}</b>` : ''}</span>`).join('')}</div>`).join('')}${HX.EV_REST[kind] ? `<div class="pz rest"><em>${t('ev.rest')}</em>${HX.EV_REST[kind].map(([k, q]) => `<span>${Art().keyImg(k, 24)}${q > 1 ? `<b>x${q}</b>` : ''}</span>`).join('')}</div>` : ''}</div></div>`;
  U.eventSheet = function (base) {
    const s = S(), R = HX.Ranked, ev = R.board(base + ':h'), L = HX.LEVELS.find(x => x.id === ev.level), first = !(s.evDone || {})[base];
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('ev.' + ev.kind)}</small><h2>${ev.level}  ${t('lv.' + ev.level)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="mhero">${Art().enemyImg(L.main, 64)}<div>${first ? `<span class="evx big">${I().credit}<b>x${HX.EV_FIRST}</b><small>${t('ev.x3')}</small></span>` : `<small class="muted">${t('ev.done1')}</small>`}</div></div>
      ${U.prizeHtml(ev.kind)}
      ${Object.keys(ev.mods).filter(k => k !== 'threat').length ? `<h4>${t('modifiers')}</h4><div class="modl evmods">${Object.keys(ev.mods).filter(k => k !== 'threat').map(k => `<div class="modr"><b>${t('mod.' + k)}</b><small>${t('modd.' + k)}</small></div>`).join('')}</div>` : ''}
      <div class="evc">${['h', 'f'].map(m => `<div class="evmode">${modeChip(m)}<small data-me="${base}:${m}"></small><button class="btn ghost sm" data-board="${m}">${I().trophy}</button><button class="btn primary sm" data-play="${m}">${I().play}</button></div>`).join('')}</div>`;
    $('shClose').onclick = U.closeSheet;
    $('sheet').querySelectorAll('[data-play]').forEach(b => b.onclick = () => { U.closeSheet(); HX.Play.start(HX.LEVELS.indexOf(L), { ranked: R.board(base + ':' + b.dataset.play) }); });
    $('sheet').querySelectorAll('[data-board]').forEach(b => b.onclick = () => U.boardSheet(base, b.dataset.board));
    $('sheet').querySelectorAll('[data-me]').forEach(el => HX.Online.mine(el.dataset.me).then(m => { el.textContent = m ? t('ev.mine', { w: m.wave, r: m.rank }) : t('ev.none'); }).catch(() => { }));
    U.openSheet();
  };

  U.levelSheet = function (i) {
    const L = HX.LEVELS[i], s = S(), rec = M().rec(s, L.id);
    if (L.tutorial) {
      $('sheet').innerHTML = `<div class="sh-head"><div><small>${L.id}  ·  ${t('tutorial')}</small><h2>${t('lv.' + L.id)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
        <h4>${t('tutlvl')}</h4><div class="tutt">${L.towers.map((k, j) => `<div class="${j === L.towers.length - 1 ? 'new' : ''}">${Art().towerImg(k, 1, null, 56)}<b>${t('t.' + k)}</b><small>${t('td.' + k)}</small></div>`).join('')}</div>
        <p class="muted">${t('tutwaves', { n: L.waves })}</p>
        <div class="sh-actions"><button class="btn primary big" id="shPlay">${I().play} ${t('play')}</button></div>`;
      $('shClose').onclick = U.closeSheet;
      $('shPlay').onclick = () => { U.closeSheet(); HX.Play.start(i, {}); };
      U.openSheet();
      return;
    }
    const B = HX.ENEMIES[L.main];
    const mods = s.mods[L.id] || (s.mods[L.id] = {}), xp = U.expOn();
    if (!xp) delete mods.elite;
    const open = M().modsOpen(s, L.id);
    const capT = Math.min(HX.THREAT.cap, HX.THREAT.max + Math.round(M().buffs(s).threatCap));
    const draw = () => {
      const use = open ? mods : {};
      const mult = M().creditMult(s, use), drop = M().lootMult(s, use);
      const dl = [[L.main, 0], [L.main, 1], [L.main, 2], ...L.mix.map(m => [m, 0])];
      const th = Math.min(capT, mods.threat || 0), mi = L.sector - 1;
      const bt = Math.floor(L.waves / 10), boost = M().boostFor(s, L);
      $('sheet').innerHTML = `
        <div class="sh-head"><div><small>${L.id}  ·  ${t('sector' + L.sector + '.name')}</small><h2>${t('lv.' + L.id)}</h2><span class="stars big">${[0, 1, 2].map(k => `<i class="${rec.obj[k] ? 'on' : ''}">${I().star}</i>`).join('')}</span></div><button class="x" id="shClose">${I().close}</button></div>
        <div class="bests"><span>${I().wave} ${t('best', { n: Math.max(rec.best || 0, rec.endless || 0) })}</span></div>
        ${boost ? `<div class="boostb k-${boost.kind || 'credits'}">${U.boostIcon(boost, L)}<span><b>${t('boost')}</b><small>${t('boostd.' + (boost.kind || 'credits'), { c: boost.credits.toFixed(1), l: boost.loot.toFixed(1), v: U.boostVal(boost).toFixed(1), h: Math.floor((boost.until - Date.now()) / 3600000), m: Math.floor((boost.until - Date.now()) / 60000) % 60 })}</small></span></div>` : ''}
        ${xp && L.id === HX.CLAMP.level ? `<div class="boostb clampb" style="--c:${HX.TOWERS.clamp.color}">${Art().towerImg('clamp', 3, null, 46)}<span><b>${t('t.clamp')}</b><small>${t(M().clampOpen(s) ? 'cl.got' : 'cl.lock', { l: L.id })}</small></span></div>` : ''}
        ${rec.stars === 3 ? '' : `<h4>${t('objectives')}</h4>
        <div class="objl">${[t('obj.0', { n: L.waves }), t('obj.1'), t('obj.2', { n: bt })].map((x, k) => `<div class="${rec.obj[k] ? 'ok' : ''}"><i>${rec.obj[k] ? I().star : I().starO}</i><span>${x}</span></div>`).join('')}</div>`}
        ${L.exp ? `<p class="exptag">${I().flask} ${t('exp.lv')}</p>` : `<h4>${t('ev.board')}</h4><div class="lvrank">${['h', 'f'].map(m => `<div class="evmode">${modeChip(m)}<small data-me="l:${L.id}:${m}"></small><button class="btn ghost sm" data-lb="${m}">${I().trophy}</button><button class="btn ghost sm" data-lp="${m}">${I().play}</button></div>`).join('')}</div>`}
        <div class="duo">
          ${L.mains ? `<div class="box"><small>${t('mostly')}</small><div class="ents">${L.mains.map(k => `<span title="${t('e.' + k)}">${Art().enemyImg(k, 36)}</span>`).join('')}</div></div>
          <div class="box boss"><small>${t('bossevery')}</small><div class="ents">${L.bosses.map(k => `<span title="${t('b.' + k)}">${Art().enemyImg(k, 36)}</span>`).join('')}</div></div>` : `<div class="box"><small>${t('mostly')}</small><div class="ent">${Art().enemyImg(L.main, 40)}<div><b style="color:${B.color}">${t('e.' + L.main)}</b><p>${t('ed.' + L.main)}</p></div></div></div>
          <div class="box boss"><small>${t('bossevery')}</small><div class="ent">${Art().enemyImg(L.boss, 40)}<div><b style="color:${HX.BOSSES[L.boss].color}">${t('b.' + L.boss)}</b><p>${t('bd.' + L.boss)}</p></div></div></div>`}
        </div>
        <h4>${t('modifiers')} ${open ? `<small class="mults"><span>${I().credit} x<b id="thM">${mult.toFixed(2)}</b></span><span class="lm">${I().bag} x<b id="thL">${drop.toFixed(2)}</b></span></small>` : ''}</h4>
        ${open ? `<div class="threat"><div class="th-top"><b>${t('threat')} <span id="thV">${th}</span></b><small id="thH"></small></div><div class="th-row"><button class="rb" id="thMinus">${I().minus}</button><input type="range" id="thr" min="0" max="${capT}" step="1" value="${th}"><button class="rb" id="thPlus">${I().plus}</button></div><small id="thR"></small></div>
          <div class="mods">${HX.modKeys(xp).map(k => `<button class="mod ${mods[k] ? 'on' : ''}" data-m="${k}"><i>${mods[k] ? I().check : ''}</i><span><b>${t('mod.' + k)}</b><small>${t('modd.' + k)}</small></span><em><span>${I().credit}+${Math.round(HX.MODS[k].credits * 100)}%</span><span class="lm">${I().bag}+${Math.round(HX.MODS[k].loot * 100)}%</span></em></button>`).join('')}</div>`
          : `<div class="lockbox">${I().lock}<span>${t('modlocked')}</span></div>`}
        ${L.tutorial ? '' : (() => { const pl = M().placed(s, L.id), cap = M().tileCap(s, L.id), sc2 = HX.TILE_SLOT((s.tileSlots || {})[L.id] || 0); return `<h4>${t('tiles')} <small>${pl.length} / ${cap}</small></h4><div class="ptl">${pl.map(f => `<div class="ptr">${HX.tileIcon(f.k, f.rar, 36)}<span><b>${t('tile.' + f.k)}  +${Math.round(HX.TILES[f.k].val[f.rar] * 100)}%</b><small>${f.ch === undefined ? t('tileen') : t(f.ch === 1 ? 'tileruns1' : 'tileruns', { n: f.ch })}</small></span>${f.ch !== undefined ? `<button class="btn ghost sm" data-en="${f.c},${f.r}" title="${HX.fmt(HX.TILE_ENCHANT[f.rar].cr)} ${t('credits')}, ${HX.TILE_ENCHANT[f.rar].v} ${t('void')}">${I().star} ${t('enchant')}</button>` : `<em class="enok">${I().star}</em>`}</div>`).join('') || `<p class="muted">${t('tilenone')}</p>`}<button class="btn ghost sm slotb" id="shSlot">${I().plus} ${t('tileslot')}<span class="slotc">${I().credit}${HX.fmt(sc2.cr)}</span><span class="slotc">${Art().voidImg(18)}${sc2.v}</span></button></div>`; })()}
        <h4>${t('drops')} <small>${t('perkill')}</small></h4>
        <div class="drops">
          <div class="dt e" title="${t('r.' + L.boss)}">${Art().relicImg(L.boss, 38)}<em>${pct(Math.min(1, HX.LOOT.relic * drop * (M().buffs(s).relicDrop || 1)))}</em></div>
          ${(L.minerals || [mi]).map(mi => { const sg = HX.surgeAt(Date.now()), x = sg.min === mi ? sg.mm : 1, bl = boost ? boost.loot || 1 : 1, bx = boost ? boost.mineral || 1 : 1, sh = L.minerals ? L.minerals.length : 1; return `<div class="dt m ${x > bx ? 'surge' : ''}" title="${t('m.' + HX.MINERAL_KEYS[mi])}">${Art().mineralImg(mi, 38)}<em>${pct(HX.MINERALS[mi].chance * drop * bl * Math.max(x, bx) / sh)}</em>${x > bx ? `<i>x${x}</i>` : ''}</div>`; }).join('')}
          ${dl.map(([k, r]) => { const sg = HX.surgeAt(Date.now()), x = sg.dust === k ? sg.dm : 1, bl = boost ? boost.loot || 1 : 1, bx = boost ? boost.dust || 1 : 1; return `<div class="dt r${r} ${x > bx ? 'surge' : ''}" title="${HX.dustName(k, r)}">${Art().dustImg(k, r, 38)}<em>${pct(HX.RARITY[r].chance * drop * bl * Math.max(x, bx))}</em>${x > bx ? `<i>x${x}</i>` : ''}</div>`; }).join('')}
          ${HX.INGOTS.map((g, k) => `<div class="dt r${k}" title="${t('ing.' + g.key)}">${Art().ingotImg(k, 38)}<em>${pct(g.chance * drop)}</em></div>`).join('')}
          ${M().voidOpen(s) ? `<div class="dt v" title="${t('void')}">${Art().voidImg(38)}<em>${pct(HX.VOID.chance * drop)}</em></div>` : ''}
        </div>
        <div class="sh-actions">${open ? `<button class="btn primary big" id="shEndless">${I().inf} ${t('endless')}</button>` : `<button class="btn primary big" id="shPlay">${I().play} ${t('play')}</button>`}${!L.exp && HX.Online.signedIn() ? `<button class="btn ghost big cobtn" id="shCoop" title="${t('co.btn')}" aria-label="${t('co.btn')}">${I().people}</button>` : ''}</div>`;
      $('shClose').onclick = U.closeSheet;
      $('sheet').querySelectorAll('.mod').forEach(b => b.onclick = () => { mods[b.dataset.m] = !mods[b.dataset.m]; M().save(s); HX.Sound.play('ui'); const sh = $('sheet').scrollTop; draw(); $('sheet').scrollTop = sh; });
      if ($('thr')) {
        const upd = v => { mods.threat = v; $('thr').value = v; $('thV').textContent = v; $('thH').textContent = `${t('hpx', { v: HX.fmtx(HX.threatHp(v)) })}  ·  ${t('threatmax', { n: capT })}`; $('thR').textContent = `${t('threatd')}: x${HX.fmtx(HX.threatCredits(v))} ${t('credits').toLowerCase()}, x${HX.fmtx(HX.threatDrop(v))} ${t('drops').toLowerCase()}`; $('thM').textContent = M().creditMult(s, mods).toFixed(2); $('thL').textContent = M().lootMult(s, mods).toFixed(2); };
        upd(th);
        $('thr').oninput = e => upd(+e.target.value);
        $('thr').onchange = () => M().save(s);
        const step = d => { upd(Math.max(0, Math.min(capT, (mods.threat || 0) + d))); M().save(s); HX.Sound.play('ui'); };
        $('thMinus').onclick = () => step(-1); $('thPlus').onclick = () => step(1);
      }
      if ($('shPlay')) $('shPlay').onclick = () => { U.closeSheet(); HX.Play.start(i, {}); };
      if ($('shCoop')) $('shCoop').onclick = () => { HX.Sound.play('ui'); HX.Coop.sheet(i, open ? { ...mods, threat: Math.min(capT, mods.threat || 0) } : {}); };
      $('sheet').querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.boardSheet('l:' + L.id, b.dataset.lb); });
      $('sheet').querySelectorAll('[data-en]').forEach(b => b.onclick = () => { const [c, r] = b.dataset.en.split(',').map(Number), f = M().placed(S(), L.id).find(x => x.c === c && x.r === r), cost = HX.TILE_ENCHANT[f.rar]; U.confirm(t('enchantq', { cr: HX.fmt(cost.cr), v: cost.v }), async () => { const x = await HX.Online.call('enchant', { level: L.id, c, r }); if (x.error) { U.flash(t('notenoughm')); return; } HX.Sound.play('buy'); U.flash(t('enchanted', { l: L.id })); U.wallet(); const sh = $('sheet').scrollTop; draw(); $('sheet').scrollTop = sh; }); });
      if ($('shSlot')) $('shSlot').onclick = () => { const sc2 = HX.TILE_SLOT((S().tileSlots || {})[L.id] || 0); U.confirm(t('tileslotq', { l: L.id, cr: HX.fmt(sc2.cr), v: sc2.v }), async () => { const x = await HX.Online.call('slot', { level: L.id }); if (x.error) { U.flash(t('notenoughm')); return; } HX.Sound.play('buy'); U.wallet(); const sh = $('sheet').scrollTop; draw(); $('sheet').scrollTop = sh; }); };
      $('sheet').querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { U.closeSheet(); HX.Play.start(i, { ranked: HX.Ranked.board('l:' + L.id + ':' + b.dataset.lp) }); });
      $('sheet').querySelectorAll('[data-me]').forEach(el => HX.Online.mine(el.dataset.me).then(m => { el.textContent = m ? t('ev.mine', { w: m.wave, r: m.rank }) : t('ev.none'); }).catch(() => { }));
      if ($('shEndless')) $('shEndless').onclick = () => { U.closeSheet(); HX.Play.start(i, { mods: { ...mods, threat: Math.min(capT, mods.threat || 0) }, endless: true }); };
    };
    draw();
    U.openSheet();
  };
  U.openSheet = () => { if ($('sheetWrap').classList.contains('hidden')) HX.Sound.play('open', .15); $('sheet').scrollTop = 0; $('sheetWrap').classList.remove('hidden'); requestAnimationFrame(() => $('sheetWrap').classList.add('open')); };
  U.closeSheet = () => { if (!$('sheetWrap').classList.contains('hidden')) HX.Sound.play('close', .15); $('sheetWrap').classList.remove('open'); setTimeout(() => $('sheetWrap').classList.add('hidden'), 180); };

  U.effText = function (e) {
    const [type, k, v] = e;
    const raw = ['startCoins', 'lives', 'haltDur', 'harvestDur', 'threatCap', 'speedMax', 'lvlMax', 'startLvl', 'boostCredits', 'boostLoot', 'tiers', 'vaultMax'].includes(type);
    const val = raw ? +(+v).toFixed(2) : +(v * 100).toFixed(1);
    return t('eff.' + type, { v: val, k: k === 'all' ? t('t.all') : HX.TOWERS[k] ? t('t.' + k) : '' }).replace(/\s+/g, ' ').trim();
  };
  U.nodeName = function (tree, n) {
    if (n.root) return tree === 'star' ? t('startree') : t('labtree');
    const [type, k] = n.eff[0];
    const kn = k === 'all' ? t('t.all') : HX.TOWERS[k] ? t('t.' + k) : '';
    if (n.special === 'asc') return t('asc', { n: t('n.' + type, { k: kn }).trim() });
    if (n.inf === true) return t('n.' + type, { k: kn }).trim() + '  ∞';
    const list = (tree === 'star' ? HX.STAR_TREE : HX.LAB_TREE).filter(o => o.b === n.b && !o.inf && o.eff[0] && o.eff[0][0] === type);
    const idx = list.indexOf(n) + 1, roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'][idx] || idx;
    return t('n.' + type, { k: kn }).trim() + (list.length > 1 ? ' ' + roman : '');
  };
  const treeOf = n => n.id[0] === 's' ? 'star' : 'lab';
  const FORGE = { x: -3.2, y: 0 };

  U.research = function (sc) {
    const s = S(), list = U.rmode === 'list';
    const tog = true ? `<span class="rtog"><button class="btn ghost sm ${list ? '' : 'on'}" data-rmode="tree">${t('rl.tree')}</button><button class="btn ghost sm ${list ? 'on' : ''}" data-rmode="list">${t('rl.list')}</button></span>` : '';
    sc.innerHTML = `<div class="tree-wrap ${list ? 'listing' : ''}" id="treeWrap">${list ? '<div class="rlist" id="rList"></div>' : '<div class="tree-plane" id="treePlane"></div>'}
      <div class="tree-tools"><span class="chip st">${I().star}<b>${M().freeStars(s)}</b></span><button class="btn ghost sm" id="trReset">${t('reset')}</button>${tog}${U.infoBtn('lab')}<span class="sp"></span>${list ? '' : `<button class="btn ghost sm jump" data-jump="s-root">${I().star}</button><button class="btn ghost sm jump" data-jump="l-root">${I().lab}</button>`}</div>
      <div class="node-card hidden" id="nodeCard"></div></div>`;
    $('trReset').onclick = () => U.confirm(t('resetq'), async () => { const r = await HX.Online.call('resetStars'); if (!r.error) U.show('research'); });
    sc.querySelectorAll('[data-rmode]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.rmode = b.dataset.rmode; U.research(sc); });
    if (list) U.rlist(); else U.tree();
  };

  const RL_WHO = ['pulse', 'burst', 'stasis', 'needle', 'gen', 'build', 'eco', 'ability'];
  const RL_WHAT = { dmg: ['dmg', 'bossDmg', 'crit', 'critDmg', 'splash', 'barrageDmg'], rate: ['rate'], range: ['range'], slow: ['slow', 'slowDur', 'haltDur'], xp: ['xp', 'lvlMax', 'startLvl', 'xpShare'], tiers: ['tiers'], coins: ['cost', 'upgCost', 'sellBack', 'startCoins', 'killCoins', 'vault', 'vaultMax'], credits: ['credits', 'enCredits', 'drop', 'radiant', 'boostCredits', 'boostLoot', 'modMult', 'threatCap', 'mine'], other: ['abilCd', 'harvestDur', 'lives', 'speedMax'] };
  const rlWho = n => HX.TOWERS[n.b] && !HX.TOWERS[n.b].eco ? n.b : n.eff.some(e => e[0] === 'vault' || e[0] === 'vaultMax' || e[0] === 'mine' || e[0] === 'tiers') ? 'build' : n.b === 'eco' ? 'eco' : n.b === 'ability' ? 'ability' : 'gen';
  const rlWhat = n => Object.keys(RL_WHAT).find(g => RL_WHAT[g].includes(n.eff[0][0])) || 'other';

  U.rlist = function () {
    const s = S(), f = U.rf || (U.rf = { who: 'pulse', what: 'all' }), box = $('rList');
    const all = [...HX.STAR_TREE, ...HX.LAB_TREE].filter(n => !n.root);
    const info = n => {
      const tree = treeOf(n), st = M().nodeState(s, tree, n), can = st.includes('open') && !M().missing(s, tree, n).length;
      const lv = tree === 'star' ? (s.star[n.id] ? 1 : 0) : M().lvl(s, n), cap = tree === 'star' ? 1 : M().labCap(n);
      const rank = can ? 0 : st.includes('open') ? 1 : st === 'gated' || st === 'locked' ? 2 : 3;
      return { n, tree, st, can, lv, cap, rank };
    };
    const rows = all.map(info);
    const inWho = r => rlWho(r.n) === f.who;
    const whoChips = RL_WHO.map(w => { const c = rows.some(r => rlWho(r.n) === w && r.can); const col = HX.TOWERS[w] ? HX.TOWERS[w].color : w === 'build' ? 'var(--gold)' : w === 'eco' ? 'var(--teal)' : w === 'ability' ? 'var(--violet)' : 'var(--cyan)'; return `<button class="rchip ${f.who === w ? 'on' : ''} ${c ? 'can' : ''}" data-who="${w}" style="--c:${col}">${HX.TOWERS[w] ? Art().towerImg(w, 1, null, 22) : ''}<span>${w === 'gen' ? t('rl.gen') : w === 'build' ? t('rl.build') : HX.TOWERS[w] ? t('t.' + w) : t(w)}</span></button>`; }).join('');
    const groups = ['all', ...Object.keys(RL_WHAT).filter(g => rows.some(r => inWho(r) && rlWhat(r.n) === g))];
    if (!groups.includes(f.what)) f.what = 'all';
    const whatChips = groups.map(g => `<button class="rchip sm ${f.what === g ? 'on' : ''} ${rows.some(r => inWho(r) && (g === 'all' || rlWhat(r.n) === g) && r.can) ? 'can' : ''}" data-what="${g}">${g === 'all' ? t('rl.all') : t('rl.' + g)}</button>`).join('');
    const list = rows.filter(r => inWho(r) && (f.what === 'all' || rlWhat(r.n) === f.what)).sort((a, b) => a.rank - b.rank || (a.tree === b.tree ? 0 : a.tree === 'star' ? -1 : 1) || (a.n.dp || 0) - (b.n.dp || 0));
    const stat = r => r.tree === 'star' ? (r.st === 'owned' ? `<i class="ok">${I().check}</i>` : `<b class="sc">${I().star}${r.n.cost}</b>`) : r.st === 'gated' || r.st === 'locked' ? `<i class="lk">${I().lock}</i>` : r.n.inf === true ? `<b>${t('lvlS', { n: r.lv })}</b>` : r.st === 'owned' ? `<i class="ok">${I().check}</i>` : `<b>${r.lv}/${r.cap}</b>`;
    const row = r => `<button class="rrow ${r.can ? 'can' : ''} ${r.st === 'owned' ? 'done' : ''} ${r.rank === 2 ? 'lock' : ''}" data-id="${r.n.id}" style="--c:${HX.BRANCH_COLOR[r.n.b]}"><i class="ri">${HX.EFFI[r.n.eff[0][0]] || I().star}</i><span><b>${U.nodeName(r.tree, r.n)}</b><small>${r.tree === 'star' ? I().star + ' ' : ''}${r.n.eff.map(U.effText).join(', ')}</small></span>${stat(r)}</button>`;
    box.innerHTML = `<div class="rchips">${whoChips}</div><div class="rchips sub">${whatChips}</div><div class="rrows">${list.map(row).join('') || `<div class="muted">${t('rl.empty')}</div>`}</div>`;
    const byId = Object.fromEntries(all.map(n => [n.id, n]));
    box.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); f.who = b.dataset.who; f.what = 'all'; $('nodeCard').classList.add('hidden'); U.rlist(); });
    box.querySelectorAll('[data-what]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); f.what = b.dataset.what; U.rlist(); });
    box.querySelectorAll('.rrow').forEach(b => b.onclick = () => { HX.Sound.play('ui'); box.querySelectorAll('.rrow').forEach(o => o.classList.toggle('sel', o === b)); U.nodeCard(byId[b.dataset.id]); });
  };

  U.tree = function () {
    const s = S(), G = 64, nodes = [...HX.STAR_TREE, ...HX.LAB_TREE];
    const wrap = $('treeWrap'), plane = $('treePlane');
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    let lines = '';
    for (const n of nodes) if (n.parent) {
      const p = byId[n.parent], st = M().nodeState(s, treeOf(n), n), col = HX.BRANCH_COLOR[n.b], on = st.startsWith('owned');
      lines += `<line x1="${p.x * G + 3000}" y1="${p.y * G + 3000}" x2="${n.x * G + 3000}" y2="${n.y * G + 3000}" stroke="${on ? col : '#24315a'}" stroke-width="${on ? 4 : 3}"/>`;
    }
    const gOwned = n => n.root || !!s.star[n.id];
    for (const n of HX.STAR_TREE) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const o = HX.STAR_TREE.find(q => q.gx === n.gx + dx && q.gy === n.gy + dy);
      if (!o) continue;
      const on = gOwned(n) && gOwned(o);
      lines += `<line x1="${n.x * G + 3000}" y1="${n.y * G + 3000}" x2="${o.x * G + 3000}" y2="${o.y * G + 3000}" stroke="${on ? '#ffd23f' : '#1f2a48'}" stroke-width="${on ? 4 : 3}"/>`;
    }
    const sr = byId['s-root'], lr = byId['l-root'];
    const rootHtml = (n, tree) => `<button class="node root ${tree}" data-id="${n.id}" style="left:${n.x * G}px;top:${n.y * G}px"><svg viewBox="-50 -50 100 100"><polygon points="${hexPts(0, 0, 44)}" class="rh1"/><polygon points="${hexPts(0, 0, 33)}" class="rh2"/></svg>${tree === 'star' ? I().star : I().lab}</button>`;
    plane.innerHTML = `<svg class="tree-lines" width="6000" height="6000" viewBox="0 0 6000 6000">${lines}</svg>
      <div class="tree-title st" style="left:${sr.x * G}px;top:${(Math.min(...HX.STAR_TREE.map(n => n.y)) - 1.3) * G}px">${I().star} ${t('startree')}</div>
      <div class="tree-title lb" style="left:${lr.x * G}px;top:${(Math.min(...HX.LAB_TREE.map(n => n.y)) - 1.3) * G}px">${I().lab} ${t('labtree')}</div>
      <div class="forge-bg" style="left:${FORGE.x * G}px;top:${FORGE.y * G}px"></div><div class="tree-title fg" style="left:${FORGE.x * G}px;top:${(FORGE.y - 2.7) * G}px">${I().chest} ${t('cores')}</div>
      ${HX.ATTACK_KINDS.map((k, i) => { const [dx, dy] = [[0, -1.25], [1.25, 0], [0, 1.25], [-1.25, 0]][i], L = s.coreLvl[k] || 0, c = HX.CORES.cost(L), can = L < HX.CORES.max && (s.cores[k] || 0) >= c.cores && s.credits >= c.credits; return `<button class="node forge ${L >= HX.CORES.max ? 'max' : L ? 'part' : 'open'} ${can ? 'can' : ''}" data-core="${k}" style="left:${(FORGE.x + dx) * G}px;top:${(FORGE.y + dy) * G}px;--c:${HX.TOWERS[k].color}">${Art().coreImg(k, 34)}${L && L < HX.CORES.max ? `<em class="lv">${L}/${HX.CORES.max}</em>` : ''}</button>`; }).join('')}${HX.primeOpen(s) ? (() => { const P = s.coreLvl.prime || 0, c = HX.PRIME.cost(P), can = HX.ATTACK_KINDS.every(x => (s.cores[x] || 0) >= c.cores) && s.credits >= c.credits; return `<button class="node forge prime ${P ? 'part' : 'open'} ${can ? 'can' : ''}" data-core="prime" style="left:${FORGE.x * G}px;top:${FORGE.y * G}px;--c:#ffffff">${Art().coreImg('prime', 34)}${P ? `<em class="lv">${P}</em>` : ''}</button>`; })() : ''}` + nodes.map(n => {
      const tree = treeOf(n);
      if (n.root) return rootHtml(n, tree);
      const st = M().nodeState(s, tree, n), big = n.tier >= 2 ? 'big' : n.tier === 1 ? 'mid' : '';
      const can = st.includes('open') && !M().missing(s, tree, n).length;
      const ic = HX.EFFI[n.eff[0][0]] || I().star;
      const lv = tree === 'star' ? (s.star[n.id] ? 1 : 0) : M().lvl(s, n), cap = tree === 'star' ? 1 : M().labCap(n);
      const fill = st === 'owned' ? 'max' : lv > 0 ? 'part' : st === 'gated' ? 'locked' : '';
      const badge = tree === 'star' ? (st === 'owned' ? '' : `<em>${n.cost}</em>`) : st === 'gated' ? `<em class="gt">${I().lock}</em>` : n.inf === true && lv ? `<em class="lv">${lv}</em>` : cap > 1 && lv > 0 && st !== 'owned' ? `<em class="lv">${lv}/${cap}</em>` : '';
      return `<button class="node ${tree} ${st} ${fill} ${big} ${n.inf ? 'inf' : ''} ${n.special === 'asc' ? 'asc' : ''} ${can ? 'can' : ''}" data-id="${n.id}" style="left:${n.x * G}px;top:${n.y * G}px;--c:${HX.BRANCH_COLOR[n.b]}">${ic}${badge}</button>`;
    }).join('');
    const view = U.view || (U.view = { x: 0, y: 0, z: 0 });
    let raf = 0, idle = 0;
    const apply = () => { plane.classList.add('moving'); clearTimeout(idle); idle = setTimeout(() => plane.classList.remove('moving'), 200); if (raf) return; raf = requestAnimationFrame(() => { raf = 0; plane.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; }); };
    const focus = list => {
      const xs = list.map(n => n.x * G), ys = list.map(n => n.y * G), w = wrap.clientWidth, h = wrap.clientHeight - 50;
      const bw = Math.max(...xs) - Math.min(...xs) + 60, bh = Math.max(...ys) - Math.min(...ys) + 160;
      view.z = Math.max(.08, Math.min(1.3, Math.min((w - 36) / bw, (h - 30) / bh)));
      view.x = w / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * view.z;
      view.y = 50 + h / 2 - (Math.max(...ys) + Math.min(...ys) - 120) / 2 * view.z;
      apply();
    };
    const centerOn = (n, z) => { view.z = z; view.x = wrap.clientWidth / 2 - n.x * G * z; view.y = 25 + wrap.clientHeight / 2 - n.y * G * z; apply(); };
    U.fitTree = () => focus(nodes);
    U.treeFocus = id => { const n = byId[id]; if (!n) return; centerOn(n, .9); const card = $('nodeCard'); if (card && !card.classList.contains('hidden')) { view.y -= card.offsetHeight / 2; apply(); } plane.querySelectorAll('.node').forEach(o => o.classList.toggle('sel', o.dataset.id === id)); };
    wrap.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); centerOn(byId[b.dataset.jump], .8); });
    if (!view.z) requestAnimationFrame(() => focus(nodes)); else apply();
    plane.querySelectorAll('.node').forEach(b => b.onclick = e => { e.stopPropagation(); if (U.dragged) return; if (b.dataset.core) U.coreCard(b.dataset.core); else U.nodeCard(byId[b.dataset.id]); plane.querySelectorAll('.node').forEach(o => o.classList.toggle('sel', o === b)); HX.Sound.play('ui'); });
    U.panZoom(wrap, view, apply);
  };

  U.panZoom = function (wrap, view, apply) {
    const pts = new Map();
    let pinch = null, start = null, lastTap = 0;
    wrap.onpointerdown = e => {
      if (e.target.closest('.node-card,.tree-tools')) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]); start = [e.clientX, e.clientY]; U.dragged = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    };
    wrap.onpointermove = e => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = wrap.getBoundingClientRect();
        zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, d / pinch); pinch = d; U.dragged = true;
      } else {
        if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) U.dragged = true;
        if (U.dragged) { if (!wrap.hasPointerCapture(e.pointerId)) wrap.setPointerCapture(e.pointerId); view.x += e.clientX - prev[0]; view.y += e.clientY - prev[1]; apply(); }
      }
    };
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (!U.dragged && !pts.size && !e.target.closest('.node,.node-card,.tree-tools')) {
        const now = performance.now();
        if (now - lastTap < 320) { U.fitTree(); lastTap = 0; } else lastTap = now;
      }
      if (!pts.size) setTimeout(() => U.dragged = false, 0);
    };
    wrap.onpointerup = up; wrap.onpointercancel = up;
    const zoomAt = (sx, sy, f) => { const z = Math.max(.12, Math.min(2.5, view.z * f)); view.x = sx - (sx - view.x) * z / view.z; view.y = sy - (sy - view.y) * z / view.z; view.z = z; apply(); };
    wrap.onwheel = e => { if (e.target.closest('.node-card:not(.hidden),.tree-tools')) return; e.preventDefault(); const r = wrap.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.pow(1.0015, -e.deltaY)); };
  };

  U.sbCfg = () => { let c = null; try { c = JSON.parse(localStorage.getItem('hexline.sb')); } catch (e) { } c = Object.assign({ n: 1, size: 1, tier: 0, mods: {}, threat: 0 }, c || {}); delete c.min; delete c.base; return c; };
  U.sandboxSheet = function () {
    const s = S(), c = U.sbCfg(), capT = Math.min(HX.THREAT.cap, HX.THREAT.max + Math.round(M().buffs(s).threatCap)), top = M().topSector(s), maxT = Math.min(4, top - 1);
    c.threat = Math.min(capT, c.threat || 0); c.tier = Math.min(maxT, c.tier | 0);
    const keep = () => localStorage.setItem('hexline.sb', JSON.stringify(c));
    const pct = v => (v >= 1 ? '+' : '-') + Math.round(Math.abs(v - 1) * 100) + '%';
    const chip = v => `<em class="sbchip ${v > 1.001 ? 'up' : v < .999 ? 'down' : ''}">${Math.abs(v - 1) < .001 ? t('sb.even') : pct(v) + ' ' + t('sb.rw')}</em>`;
    const draw = () => {
      const hp = HX.sandboxHp(c) * HX.threatHp(c.threat), mc = Object.keys(HX.MODS).filter(k => c.mods[k]).reduce((a, k) => a + HX.MODS[k].credits, 0);
      const rw = HX.sandboxRw(c) * (1 + mc + HX.threatCredits(c.threat) - 1);
      const entr = [1, 2, 3].map(n => `<button class="sbcard ${c.n === n ? 'on' : ''}" data-sb="n" data-v="${n}"><span class="sbspawn">${'<i></i>'.repeat(n)}</span><b>${n}</b><small>${t(n > 1 ? 'sb.entrs' : 'sb.entr1')}</small>${chip(HX.SANDBOX.entr[n - 1])}</button>`).join('');
      const sizes = HX.SANDBOX.sizes.map(([w, h], i) => `<button class="sbcard ${c.size === i ? 'on' : ''}" data-sb="size" data-v="${i}"><span class="sbgrid"><i style="width:${w * 2}px;height:${h * 2}px"></i></span><b>${t('sb.sz' + i)}</b><small>${w} x ${h}</small>${chip(HX.SANDBOX.size[i])}</button>`).join('');
      const mins = HX.MINERALS.map((m, i) => { const lock = i > maxT, on = i <= c.tier; return `<button class="sbstep ${on ? 'on' : ''} ${lock ? 'lock' : ''}" data-mi="${i}" ${lock ? 'disabled' : ''} style="--mc:${m.color}"><span class="sbgem">${lock ? I().lock : Art().mineralImg(i, 30)}</span><b>${t('m.' + HX.MINERAL_KEYS[i])}</b><small>${lock ? t('sb.secn', { n: i + 1 }) : i ? '+' + Math.round(HX.SANDBOX.min[i] * 100) + '% ' + t('sb.hp') : t('sb.base')}</small></button>`; }).join('');
      $('sheet').innerHTML = `<div class="sh-head"><div><small>${I().flask} ${t('exp.title')}  ·  ${t('sector')} ${top}</small><h2>${t('sb.title')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
        <p class="exptag">${I().flask} ${t('sb.d')}</p>
        <div class="sbsum"><div class="hp"><small>${t('sb.hpT')}</small><b>x${hp.toFixed(2)}</b></div><div class="rw"><small>${t('sb.rwT')}</small><b>x${rw.toFixed(2)}</b></div></div>
        <h4>${t('sb.entr')}</h4><div class="sbcards c3">${entr}</div>
        <h4>${t('sb.size')}</h4><div class="sbcards c4">${sizes}</div>
        <h4>${t('sb.min')}</h4><p class="muted sbhint">${t('sb.minh')}</p><div class="sbtrack">${mins}</div>
        <h4>${t('modifiers')}</h4>
        <div class="threat"><div class="th-top"><b>${t('threat')} <span id="thV">${c.threat}</span></b><small>${t('hpx', { v: HX.fmtx(HX.threatHp(c.threat)) })}</small></div><div class="th-row"><button class="rb" id="thMinus">${I().minus}</button><input type="range" id="thr" min="0" max="${capT}" step="1" value="${c.threat}"><button class="rb" id="thPlus">${I().plus}</button></div></div>
        <div class="mods">${Object.keys(HX.MODS).map(k => `<button class="mod ${c.mods[k] ? 'on' : ''}" data-m="${k}"><i>${c.mods[k] ? I().check : ''}</i><span><b>${t('mod.' + k)}</b><small>${t('modd.' + k)}</small></span></button>`).join('')}</div>
        <div class="sh-actions"><button class="btn primary big" id="sbGo">${I().play} ${t('sb.go')}</button></div>`;
      $('shClose').onclick = U.closeSheet;
      const re = () => { keep(); const y = $('sheet').scrollTop; draw(); $('sheet').scrollTop = y; };
      $('sheet').querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { c[b.dataset.sb] = +b.dataset.v; HX.Sound.play('ui'); re(); });
      $('sheet').querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { const i = +b.dataset.mi; c.tier = i === c.tier ? Math.max(0, i - 1) : i; HX.Sound.play('ui'); re(); });
      $('sheet').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { c.mods[b.dataset.m] = !c.mods[b.dataset.m]; HX.Sound.play('ui'); re(); });
      const step = v => { c.threat = Math.max(0, Math.min(capT, v)); re(); };
      $('thr').onchange = e => step(+e.target.value);
      $('thr').oninput = e => { $('thV').textContent = e.target.value; };
      $('thMinus').onclick = () => step(c.threat - 1); $('thPlus').onclick = () => step(c.threat + 1);
      $('sbGo').onclick = () => { keep(); U.closeSheet(); HX.Play.start(-2, { sandbox: JSON.parse(JSON.stringify(c)) }); };
    };
    draw();
    U.openSheet();
  };
  U.coreCard = function (k) {
    if (k === 'prime') return U.primeCard();
    const s = S(), el = $('nodeCard'), L = s.coreLvl[k] || 0, c = HX.CORES.cost(L), have = s.cores[k] || 0, maxed = L >= HX.CORES.max;
    const can = !maxed && have >= c.cores && s.credits >= c.credits;
    el.innerHTML = `<button class="x" id="ncClose">${I().close}</button><div class="nc-body"><small style="color:${HX.TOWERS[k].color}">${t('cores')}</small><h3>${t('core.' + k)}</h3>
      <div class="lvlrow">${Array.from({ length: HX.CORES.max }, (_, i) => `<i class="${i < L ? 'on' : ''}"></i>`).join('')}<small>${t('lvlof', { a: L, b: HX.CORES.max })}</small></div>
      <p>${t('cored.' + k)}</p>
      ${maxed ? '' : `<h4>${t('cost')}</h4><div class="costs"><div class="cl ${have >= c.cores ? '' : 'bad'}">${Art().coreImg(k, 30)}<span></span><b>${have} / ${c.cores}</b></div><div class="cl ${s.credits >= c.credits ? '' : 'bad'}">${I().credit}<span>${t('credits')}</span><b>${HX.fmt(s.credits)} / ${HX.fmt(c.credits)}</b></div></div>`}</div>
      ${maxed ? `<div class="owned">${I().check} ${t('maxlvl')}</div>` : `<button class="btn primary big" id="ncBuy" ${can ? '' : 'disabled'}>${t('upgrade')}  ·  ${t('lvl', { n: L + 1 })}</button>`}`;
    el.classList.remove('hidden');
    $('ncClose').onclick = () => { el.classList.add('hidden'); document.querySelectorAll('.node.sel').forEach(o => o.classList.remove('sel')); };
    if ($('ncBuy')) $('ncBuy').onclick = async () => { $('ncBuy').disabled = true; const r = await HX.Online.call('core', { k }); if (r.error) { U.fail(); return; } HX.Sound.play('buy'); U.wallet(); const v = Object.assign({}, U.view); U.research($('screen')); Object.assign(U.view, v); U.coreCard(k); };
  };
  U.primeCard = function () {
    const s = S(), el = $('nodeCard'), P = s.coreLvl.prime || 0, c = HX.PRIME.cost(P);
    const can = HX.ATTACK_KINDS.every(x => (s.cores[x] || 0) >= c.cores) && s.credits >= c.credits;
    el.innerHTML = `<button class="x" id="ncClose">${I().close}</button><div class="nc-body"><small>${t('cores')}  ·  ${t('inf')}</small><h3>${t('core.prime')}</h3>
      <div class="lvlrow"><small>${t('lvl', { n: P })}  ·  +${Math.round(HX.PRIME.dmg * P * 100)}%</small></div>
      <p>${t('cored.prime')}</p>
      <h4>${t('cost')}</h4><div class="costs">${HX.ATTACK_KINDS.map(x => `<div class="cl ${(s.cores[x] || 0) >= c.cores ? '' : 'bad'}">${Art().coreImg(x, 30)}<span>${t('core.' + x)}</span><b>${s.cores[x] || 0} / ${c.cores}</b></div>`).join('')}<div class="cl ${s.credits >= c.credits ? '' : 'bad'}">${I().credit}<span>${t('credits')}</span><b>${HX.fmt(s.credits)} / ${HX.fmt(c.credits)}</b></div></div></div>
      <button class="btn primary big" id="ncBuy" ${can ? '' : 'disabled'}>${t('upgrade')}  ·  ${t('lvl', { n: P + 1 })}</button>`;
    el.classList.remove('hidden');
    $('ncClose').onclick = () => { el.classList.add('hidden'); document.querySelectorAll('.node.sel').forEach(o => o.classList.remove('sel')); };
    $('ncBuy').onclick = async () => { $('ncBuy').disabled = true; const r = await HX.Online.call('core', { k: 'prime' }); if (r.error) { U.fail(); return; } HX.Sound.play('buy'); U.wallet(); const v = Object.assign({}, U.view); U.research($('screen')); Object.assign(U.view, v); U.primeCard(); };
  };
  U.nodeCard = function (n) {
    const s = S(), tree = treeOf(n), el = $('nodeCard'), st = M().nodeState(s, tree, n), miss = M().missing(s, tree, n);
    if (n.root) { el.classList.add('hidden'); return; }
    const col = HX.BRANCH_COLOR[n.b], maxed = st === 'owned', lv = tree === 'star' ? 0 : M().lvl(s, n), cap = tree === 'star' ? 1 : M().labCap(n), multi = n.inf !== true && cap > 1, gate = tree === 'lab' && M().gate(s, n);
    const line = (ic, name, have, need, hint) => `<div class="cl ${have >= need || maxed ? '' : 'bad'}">${ic}<span><em>${name}</em>${have < need && !maxed && hint ? `<small>${hint}</small>` : ''}</span><b>${HX.fmt(have)} / ${HX.fmt(need)}</b></div>`;
    let cost = '';
    if (tree === 'star') cost = line(I().star, t('stars'), M().freeStars(s), n.cost);
    else if (!maxed) {
      const c = M().nodeCost(s, n);
      cost += line(I().credit, t('credits'), s.credits, c.credits);
      for (const [k, r, q] of c.dust) { const lvl = HX.LEVELS.find(L => L.main === k && !L.tutorial); cost += line(Art().dustImg(k, RK.indexOf(r), 30), HX.dustName(k, RK.indexOf(r)), (s.dust[k] || [0, 0, 0])[RK.indexOf(r)], q, lvl ? t('farm', { l: lvl.id }) : '', 1); }
      for (const [k, q] of c.ingot || []) { const i = HX.INGOT_KEYS.indexOf(k); cost += line(Art().ingotImg(i, 30), t('ing.' + k), s.ingot[i], q, t('ingany'), 1); }
      for (const [k, q] of c.mineral || []) { const i = HX.MINERAL_KEYS.indexOf(k); cost += line(Art().mineralImg(i, 30), t('m.' + k), s.mineral[i], q, t('mfrom', { n: i + 1 }), 1); }
      for (const [b, q] of c.relic || []) { const lvl = HX.LEVELS.find(L => L.boss === b && !L.tutorial); cost += line(Art().relicImg(b, 30), t('r.' + b), s.relics[b] || 0, q, t('farm', { l: lvl.id }), 1); }
      if (c.void) cost += line(Art().voidImg(30), t('void'), s.void, c.void, '', 1);
    }
    const head = `${tree === 'star' ? t('startree') : t('labtree')}  ·  ${['eco', 'ability', 'combat', 'prog'].includes(n.b) ? t(n.b) : t('t.' + n.b)}${n.inf === true ? '  ·  ' + t('inf') : ''}`;
    const action = maxed ? `<div class="owned">${I().check} ${multi ? t('maxlvl') : t('owned')}${n.inf === true ? '  ·  ' + t('lvl', { n: lv }) : ''}</div>` : st === 'locked' ? `<div class="muted">${t('needparent')}</div>` : `<button class="btn primary big" id="ncBuy" ${miss.length ? 'disabled' : ''}>${t('buy')}${n.inf === true || multi ? '  ·  ' + t('lvl', { n: lv + 1 }) : ''}</button>`;
    const gateHtml = gate ? `<div class="gate">${gate.lvl ? `<i class="gic">${HX.EFFI[gate.p.eff[0][0]] || I().lab}</i>` : gate.goal ? `<i class="gic">${gate.goal === 's6' || gate.goal === 'stars' ? I().star : I().trophy}</i>` : Art().towerImg(gate.k, 1, null, 34)}<span><b>${gate.lvl ? t('gate.lvl', { n: gate.need, p: U.nodeName('lab', gate.p) }) : gate.goal ? t('gate.' + gate.goal, { n: gate.need }) : t(gate.k === 'stasis' ? 'gate.slow' : 'gate.kill', { n: HX.fmt(gate.need), k: t('t.' + gate.k) })}</b><span class="xpb"><i style="width:${Math.min(100, gate.have / gate.need * 100)}%"></i></span></span><em>${HX.fmt(gate.have)} / ${HX.fmt(gate.need)}</em></div>` : '';
    const lvlHtml = multi ? `<div class="lvlrow">${Array.from({ length: cap }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}<small>${t('lvlof', { a: lv, b: cap })}</small></div>` : '';
    const effNow = multi && lv ? `<br><small>${t('lvl', { n: lv })}: ${n.eff.map(e => U.effText([e[0], e[1], e[2] * M().effMul(n, lv)])).join(', ')}</small>` : '';
    const effNext = multi && lv && !maxed ? `<br><small>${t('lvl', { n: lv + 1 })}: ${n.eff.map(e => U.effText([e[0], e[1], e[2] * M().effMul(n, lv + 1)])).join(', ')}</small>` : '';
    el.innerHTML = `<button class="x" id="ncClose">${I().close}</button><div class="nc-body"><small style="color:${col}">${head}</small><h3>${U.nodeName(tree, n)}</h3>${lvlHtml}<p>${n.eff.map(U.effText).join(', ')}${effNow}${effNext}${n.inf && lv ? `<br><small>${t('lvl', { n: lv })}: ${U.effText([n.eff[0][0], n.eff[0][1], n.eff[0][2] * lv])}</small>` : ''}</p>${gateHtml}${cost ? `<h4>${t('cost')}</h4><div class="costs">${cost}</div>` : ''}</div>${action}`;
    if ($('rList')) { el.querySelector('.nc-body').insertAdjacentHTML('beforeend', `<button class="btn ghost sm intree" id="ncTree">${I().lab} ${t('rl.intree')}</button>`); $('ncTree').onclick = () => { HX.Sound.play('ui'); U.rmode = 'tree'; U.research($('screen')); requestAnimationFrame(() => { U.nodeCard(n); U.treeFocus(n.id); }); }; }
    el.classList.remove('hidden');
    $('ncClose').onclick = () => { el.classList.add('hidden'); document.querySelectorAll('.node.sel').forEach(o => o.classList.remove('sel')); };
    if ($('ncBuy')) $('ncBuy').onclick = async () => { $('ncBuy').disabled = true; const r = await HX.Online.call('buy', { tree, id: n.id }); if (r.error) { U.fail(); $('ncBuy').disabled = false; return; } HX.Sound.play('buy'); U.wallet(); const v = Object.assign({}, U.view), sy = $('rList') ? $('rList').scrollTop : 0; U.research($('screen')); Object.assign(U.view, v); if ($('rList')) $('rList').scrollTop = sy; U.nodeCard(n); document.querySelector(`.node[data-id="${n.id}"]`)?.classList.add('sel'); };
  };

  U.inventory = function (sc) {
    const s = S(), vo = M().voidOpen(s);
    const reached = i => HX.LEVELS.some((L, j) => L.sector === i + 1 && M().unlocked(s, j));
    const tg = {};
    for (const x of s.tiles || []) { const k = x.k + '|' + x.r; (tg[k] = tg[k] || []).push(x); }
    sc.innerHTML = `<div class="inv"><div class="inv-a">
      <section><h3 class="ttl">${t('tiles')}</h3>${Object.keys(tg).length ? `<div class="tilegrid">${Object.values(tg).sort((a, b) => b[0].r - a[0].r).map(g => `<button class="tilec tr${g[0].r}" data-tk="${g[0].k}" data-tr="${g[0].r}">${HX.tileIcon(g[0].k, g[0].r, 44)}<span><b>${t('tile.' + g[0].k)}</b><small>+${Math.round(HX.TILES[g[0].k].val[g[0].r] * 100)}%  ·  ${t('rar.' + g[0].r)}</small></span><em>x${g.length}</em></button>`).join('')}</div>` : `<p class="muted">${t('notiles')}</p>`}</section>
      <section><h3 class="ttl">${t('ingots')}</h3>
      <div class="ingots">${HX.INGOTS.map((g, i) => `<div class="ing r${i} ${s.ingot[i] ? '' : 'zero'}" data-mt="ingot" data-mr="${i}">${Art().ingotImg(i, 44)}<span><b>${t('ing.' + g.key)}</b><small>${pct(g.chance)}</small></span><em>${HX.fmt(s.ingot[i])}</em></div>`).join('')}</div></section>
      <section><h3 class="ttl">${t('minerals')}</h3>
      <div class="ingots">${HX.MINERALS.map((g, i) => `<div class="ing m ${s.mineral[i] ? '' : 'zero'}" data-mt="mineral" data-mr="${i}">${reached(i) ? Art().mineralImg(i, 44) : `<i class="lockic">${I().lock}</i>`}<span><b>${t('m.' + g.key)}</b><small>${t('mfrom', { n: i + 1 })}</small></span><em>${HX.fmt(s.mineral[i])}</em></div>`).join('')}
      <div class="ing v ${s.void ? '' : 'zero'}" data-mt="void" data-mr="0">${vo ? Art().voidImg(44) : `<i class="lockic">${I().lock}</i>`}<span><b>${t('void')}</b><small>${vo ? t('voidd') : t('voidlocked')}</small></span><em>${HX.fmt(s.void)}</em></div></div></section>
      <section><h3 class="ttl">${t('relics')}</h3>
      <div class="relics">${HX.BOSS_KINDS.map(b => { const q = s.relics[b] || 0; return `<div class="relic ${q ? '' : 'zero'}" data-mt="relic" data-mk="${b}" data-mr="0">${Art().relicImg(b, 44)}<b>${t('r.' + b)}</b><small>${q ? 'x' + q : t('notfound')}</small></div>`; }).join('')}</div></section></div>
      <div class="inv-b"><section><h3 class="ttl">${t('dusts')}</h3>
      <div class="mat-rows">${HX.ENEMY_KINDS.map(k => {
        const bag = s.dust[k] || [0, 0, 0], lvl = HX.LEVELS.find(L => L.main === k && !L.tutorial);
        return `<div class="mrow"><div class="me"><i class="sw" style="background:${HX.ENEMIES[k].color}"></i><span><b>${HX.dustName(k, 0)}</b><small>${t('fromE', { e: t('e.' + k) })}${lvl ? '  ·  ' + lvl.id : ''}</small></span></div>
          <div class="md">${[0, 1, 2].map(r => `<span class="dq r${r} ${bag[r] ? '' : 'zero'}" title="${HX.dustName(k, r)}" data-mt="dust" data-mk="${k}" data-mr="${r}">${Art().dustImg(k, r, 30)}<b>${HX.fmt(bag[r])}</b></span>`).join('')}</div></div>`;
      }).join('')}</div></section></div></div>`;
    sc.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.tileSheet(b.dataset.tk, +b.dataset.tr); });
    sc.querySelectorAll('[data-mt]').forEach(el => el.onclick = () => { HX.Sound.play('ui'); U.matSheet(el.dataset.mt, el.dataset.mk || null, +el.dataset.mr); });
  };

  U.player = function (sc) {
    const sub = U.sub || 'profile';
    const head = `<div class="subtabs seg">${[['profile', 'user', 'pl.profile'], ['set', 'gear', 'tab.settings'], ['guide', 'help', 'guide']].concat(HX.Online.isAdmin() ? [['reports', 'chat', 'rp.list'], ['admin', 'gear', 'adm.tab']] : []).map(([k, ic, l]) => `<button data-sub="${k}" class="${sub === k ? 'on' : ''}">${I()[ic]} ${t(l)}</button>`).join('')}</div>`;
    if (sub === 'guide') sc.innerHTML = head + U.guideHtml();
    else if (sub === 'admin') { sc.innerHTML = head + '<div class="adm" id="admBox"><div class="spinwrap"><div class="spin"></div></div></div>'; U.adminPanel(); }
    else if (sub === 'reports') { sc.innerHTML = head + '<div class="rplist" id="rpList"><div class="spinwrap"><div class="spin"></div></div></div>'; U.reportList(); }
    else if (sub === 'set') { sc.innerHTML = head + '<div id="setBox"></div>'; U.settings($('setBox')); }
    else { sc.innerHTML = head + U.profileHtml(); U.bindProfile(sc); }
    sc.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { U.sub = b.dataset.sub; HX.Sound.play('ui'); U.show('player'); });
  };
  U.profileHtml = function () {
    const s = S(), P = HX.Online.profile || {}, title = s.title || 'rookie', frame = s.frame || 'basic';
    const labN = HX.LAB_TREE.filter(n => !n.root && (s.lab[n.id] || 0) > 0).length;
    const stats = [[I().star, t('stars'), M().totalStars(s) + ' / 90'], [I().wave, t('pl.runs'), HX.fmt(s.stats.runs || 0)], [I().check, t('pl.wins'), HX.fmt(s.stats.wins || 0)], [I().barrage, t('killsT'), HX.fmt(s.stats.kills || 0)], [I().lab, t('labtree'), labN], [I().flame, t('mode.h'), t('wave') + ' ' + (s.stats.hell || 0)], [I().chest, t('chests'), HX.fmt(s.stats.chests || 0)]];
    return `<div class="profile">
      <div class="phead">${U.avatar(P.name, frame, 76)}<div class="pname"><b id="plName"></b><small>${U.ttl(title)}</small></div><div class="pact"><button class="btn ghost sm" id="plRename">${t('on.rename')}</button><button class="btn ghost sm" id="plOut">${t('on.out')}</button></div></div>
      <div class="pstats">${stats.map(([ic, l, v]) => `<div>${ic}<small>${l}</small><b>${v}</b></div>`).join('')}</div>
      <h3 class="ttl">${t('pl.titles')}</h3>
      <div class="ptitles">${HX.TITLES.filter(id => !HX.GRANT_TITLES.includes(id) || HX.Player.titleOk(s, id)).map(id => { const ok = HX.Player.titleOk(s, id); return `<button class="ptitle t${HX.TITLE_RAR[id] || 0} ${ok ? '' : 'lock'} ${id === title ? 'on' : ''}" data-title="${id}" title="${t('trar.' + (HX.TITLE_RAR[id] || 0))}">${ok ? '' : I().lock}${t('ttl.' + id)}</button>`; }).join('')}</div>
      <h3 class="ttl">${t('pl.frames')}</h3>
      <div class="pframes">${HX.FRAMES.map(id => { const ok = HX.Player.frameOk(s, id); return `<button class="pframe ${ok ? '' : 'lock'} ${id === frame ? 'on' : ''}" data-frame="${id}">${U.avatar(P.name, id, 46)}<small>${t('fr.' + id)}</small></button>`; }).join('')}</div>
      <h3 class="ttl">${t('pl.ach')}</h3>
      <div class="pach">${HX.ACH.map(a => { const ok = !!s.ach[a.id], pr = !ok && a.prog ? a.prog(s) : null; return `<div class="pa ${ok ? 'on' : ''}">${ok ? I().check : I().lock}<span><b>${t('ach.' + a.id)}</b><small>${[a.title ? t('pl.gives', { x: t('ttl.' + a.title) }) : '', a.frame ? t('pl.givesf', { x: t('fr.' + a.frame) }) : ''].filter(Boolean).join('  ·  ')}</small>${pr ? `<span class="xpb"><i style="width:${Math.min(100, pr[0] / pr[1] * 100)}%"></i></span>` : ''}</span></div>`; }).join('')}</div>
      <h3 class="ttl">${t('badges')}</h3>
      <div class="badges">${HX.THREAT_BADGES.map(([th, v]) => `<div class="bdg ${s.badges[th] ? 'on' : ''}">${I().trophy}<b>${th}</b><small>${s.badges[th] ? t('owned') : '+' + v + ' ' + t('void')}</small></div>`).join('')}</div></div>`;
  };
  U.bindProfile = function (sc) {
    const P = HX.Online.profile || {};
    $('plName').textContent = P.name || '';
    $('plRename').onclick = U.renameSheet;
    $('plOut').onclick = () => U.confirm(t('on.outq'), () => HX.Online.signOut());
    sc.querySelectorAll('[data-title]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.cosmeticSheet('title', b.dataset.title); });
    sc.querySelectorAll('[data-frame]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.cosmeticSheet('frame', b.dataset.frame); });
  };
  U.cosmeticSheet = function (kind, id) {
    const s = S(), P = HX.Online.profile || {}, ok = kind === 'title' ? HX.Player.titleOk(s, id) : HX.Player.frameOk(s, id), on = (kind === 'title' ? s.title || 'rookie' : s.frame || 'basic') === id;
    const a = HX.ACH.find(x => x[kind] === id), pr = a && !ok && a.prog ? a.prog(s) : null;
    const how = id === 'rookie' || id === 'basic' ? t('how.start') : HX.GRANT_TITLES.includes(id) ? t('how.' + id) : a ? (a.event ? t('how.event', { a: t('ach.' + a.id) }) : t('ach.' + a.id)) : '';
    const rar = kind === 'title' ? HX.TITLE_RAR[id] || 0 : null;
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${kind === 'title' ? t('pl.titles') : t('pl.frames')}${rar !== null ? '  ·  ' + t('trar.' + rar) : ''}</small><h2>${kind === 'title' ? U.ttl(id) : t('fr.' + id)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="mhero">${kind === 'frame' ? U.avatar(P.name, id, 72) : `<div class="ttbig">${U.ttl(id)}</div>`}<div><small>${ok ? t('how.got') : t('how.get')}</small><b class="howt">${how}</b>${pr ? `<span class="xpb"><i style="width:${Math.min(100, pr[0] / pr[1] * 100)}%"></i></span><small>${HX.fmt(pr[0])} / ${HX.fmt(pr[1])}</small>` : ''}</div></div>
      <div class="sh-actions">${ok ? (on ? `<div class="owned">${I().check} ${t('how.on')}</div>` : `<button class="btn primary big" id="cEq">${t('how.equip')}</button>`) : `<div class="owned lockd">${I().lock} ${t('how.locked')}</div>`}</div>`;
    $('shClose').onclick = U.closeSheet;
    if ($('cEq')) $('cEq').onclick = async () => { const r = await HX.Online.call('equip', { [kind]: id }); if (!r.error) { HX.Sound.play('ui'); U.closeSheet(); U.show('player'); } };
    U.openSheet();
  };
  U.settings = function (sc) {
    const s = S(), o = s.opt;
    const seg = (key, vals) => `<div class="seg sm">${vals.map(([v, l]) => `<button data-o="${key}" data-v="${v}" class="${String(o[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const row = (label, ctl) => `<div class="srow"><span>${label}</span>${ctl}</div>`;
    sc.innerHTML = `<div class="set">
      <h3 class="ttl">${t('game')}</h3>
      ${row(t('language'), `<div class="seg sm"><button data-l="en" class="${HX.lang === 'en' ? 'on' : ''}">English</button><button data-l="fr" class="${HX.lang === 'fr' ? 'on' : ''}">Français</button></div>`)}
      ${toggle('data-snd', t('sound'), s.sound)}
      ${toggle('data-mus', t('music'), s.music !== false)}
      <h3 class="ttl">${t('gameplay')}</h3>
      ${toggle('data-t="autoCall"', t('o.autoCall'), o.autoCall)}
      ${toggle('data-t="keepSpeed"', t('o.keepSpeed'), o.keepSpeed)}
      ${toggle('data-t="bg"', t('o.bg'), o.bg !== false)}
      <h3 class="ttl">${t('kb.title')}</h3>
      ${Object.keys(HX.KEYBIND).map(ab => row(t('a.' + ab), `<div class="kbset">${[0, 1].map(i => `<button class="kbk" data-kb="${ab}" data-ki="${i}">${HX.keyName(((o.keys || {})[ab] || HX.KEYBIND[ab])[i] || '')}</button>`).join('')}</div>`)).join('')}
      <small class="dkhint">${t('kb.hint')}</small>
      <button class="btn ghost sm kbreset" id="kbReset">${t('kb.reset')}</button>
      <h3 class="ttl">${t('display')}</h3>
      ${toggle('data-t="glow"', t('o.glow'), o.glow)}
      ${toggle('data-t="pops"', t('o.pops'), o.pops)}
      ${toggle('data-t="motion"', t('o.motion'), o.motion)}
      ${row(t('o.effects'), seg('effects', [['full', t('full')], ['light', t('light')], ['min', t('fxmin')]]))}
      ${row(t('o.hp'), seg('hp', [['hurt', t('hurt')], ['always', t('allways')], ['never', t('never')]]))}
      ${window.hxDesktop ? `<h3 class="ttl">${t('dk.title')}</h3>
      ${toggle('data-dk="fs"', t('dk.fs'), false)}
      ${toggle('data-dk="fsStart"', t('dk.fsstart'), true)}
      ${row(t('dk.zoom'), `<div class="seg sm" id="dkZoom"></div>`)}
      <small class="dkhint">${t('dk.hint')}</small>` : ''}
      <h3 class="ttl">${t('perf')}</h3>
      ${row(t('o.res'), seg('res', [[1, '100%'], [.75, '75%'], [.5, '50%']]))}
      ${row(t('o.fps'), seg('fps', [[60, '60'], [30, '30']]))}
      <button class="btn ghost danger" id="stReset">${t('resetsave')}</button>
      ${HX.Online.signedIn && HX.Online.signedIn() ? `<button class="btn ghost danger" id="stDel">${t('delacc')}</button>` : ''}
      <div class="about"><div class="ai">${HX.appIcon}</div><div><b>THE HEXLINE</b><small>${t('version', { v: HX.VERSION })}</small><a class="gpriv" href="privacy.html" target="_blank" rel="noopener">${t('on.privlink')}</a></div><a class="nfx" href="https://novafox.fr" target="_blank" rel="noopener"><span class="nfxorb"><svg class="nfxfox" viewBox="20 14 160 168"><defs><clipPath id="nfxHead"><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z"/></clipPath></defs><path d="M52 92C44 60 46 34 58 22C72 30 88 50 96 70Z" fill="#F28C28"/><path d="M148 92C156 60 154 34 142 22C128 30 112 50 104 70Z" fill="#F28C28"/><path d="M60 80C56 60 58 44 63 36C72 44 80 56 86 68Z" fill="#20252B"/><path d="M140 80C144 60 142 44 137 36C128 44 120 56 114 68Z" fill="#20252B"/><circle cx="66" cy="50" r="1.6" fill="#F5F3EF"/><circle cx="71" cy="60" r="1" fill="#F5F3EF"/><circle cx="134" cy="52" r="1.2" fill="#F5F3EF"/><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z" fill="#F28C28"/><path clip-path="url(#nfxHead)" d="M100 180C82 168 50 150 36 124C58 128 80 122 100 136C120 122 142 128 164 124C150 150 118 168 100 180Z" fill="#F5F3EF"/><path d="M100 74C101 81 103 83 110 84C103 85 101 87 100 94C99 87 97 85 90 84C97 83 99 81 100 74Z" fill="#F5F3EF"/><ellipse cx="76" cy="110" rx="7" ry="9" fill="#20252B"/><ellipse cx="124" cy="110" rx="7" ry="9" fill="#20252B"/><circle cx="78.5" cy="106" r="2.4" fill="#FFFFFF"/><circle cx="126.5" cy="106" r="2.4" fill="#FFFFFF"/><ellipse cx="100" cy="163" rx="9" ry="6.5" fill="#20252B"/></svg></span><span class="nfxtx"><small>${t('bynova')}</small><b>NOVAFOX</b><em>novafox.fr</em></span></a></div></div>`;
    const re = () => U.show('player');
    sc.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { HX.lang = s.lang = b.dataset.l; M().save(s); re(); });
    sc.querySelector('[data-mus] input').onchange = e => { s.music = e.target.checked; M().save(s); HX.Sound.music(s.music); };
    sc.querySelector('[data-snd] input').onchange = e => { s.sound = e.target.checked; HX.Sound.on = s.sound; M().save(s); HX.Sound.play('ui'); };
    sc.querySelectorAll('label[data-t] input').forEach(inp => inp.onchange = e => { const k = inp.closest('label').dataset.t; o[k] = e.target.checked; HX.fxOff = !o.glow; M().save(s); HX.Sound.play('ui'); if (k === 'motion') U.wallet(); });
    sc.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => {
      if (U.kbWait) return;
      HX.Sound.play('ui');
      b.textContent = t('kb.press'); b.classList.add('wait');
      U.kbWait = e => {
        e.preventDefault(); e.stopImmediatePropagation();
        window.removeEventListener('keydown', U.kbWait, true); U.kbWait = null;
        const k = HX.keyOf(e);
        if (e.key !== 'Escape' && k && k !== ' ' && !['f', 'n', 'p', 'escape', 'shift', 'control', 'alt', 'meta', 'tab', 'enter'].includes(k)) {
          const ab = b.dataset.kb, i = +b.dataset.ki, keys = Object.assign({}, o.keys || {});
          for (const x of Object.keys(HX.KEYBIND)) keys[x] = (keys[x] || HX.KEYBIND[x]).map(v => v === k ? '' : v);
          keys[ab] = keys[ab].slice(); keys[ab][i] = k; o.keys = keys; M().save(s);
        } else if (e.key !== 'Escape') U.flash(t('kb.bad'));
        re();
      };
      window.addEventListener('keydown', U.kbWait, true);
    });
    $('kbReset').onclick = () => { delete o.keys; M().save(s); HX.Sound.play('ui'); re(); };
    sc.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const k = b.dataset.o, raw = b.dataset.v; o[k] = isNaN(+raw) ? raw : +raw; M().save(s); HX.Sound.play('ui'); re(); });
    if ($('stDel')) $('stDel').onclick = () => U.confirm(t('delaccq'), () => U.confirm(t('delaccq2'), async () => { const r = await HX.Online.call('deleteMe', { confirm: 'DELETE' }); if (r.error || !r.deleted) { U.fail(); return; } try { for (const k of Object.keys(localStorage)) if (k.startsWith('hexline')) localStorage.removeItem(k); } catch (e) { } try { await HX.Online.signOut(); } catch (e) { } location.reload(); }));
    if (window.hxDesktop) {
      const D = window.hxDesktop, fsIn = sc.querySelector('[data-dk="fs"] input'), stIn = sc.querySelector('[data-dk="fsStart"] input');
      D.prefs().then(p => {
        fsIn.checked = !!p.fs; stIn.checked = !!p.fsStart;
        const z = $('dkZoom');
        z.innerHTML = p.zooms.map(v => `<button data-z="${v}" class="${v === p.zoom ? 'on' : ''}">${Math.round(v * 100)}%</button>`).join('');
        z.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { D.set('zoom', +b.dataset.z); HX.Sound.play('ui'); z.querySelectorAll('[data-z]').forEach(o => o.classList.toggle('on', o === b)); });
      });
      fsIn.onchange = () => { D.fullscreen(fsIn.checked); HX.Sound.play('ui'); };
      stIn.onchange = () => { D.set('fsStart', stIn.checked); HX.Sound.play('ui'); };
    }
    $('stReset').onclick = () => U.confirm(t('resetsaveq'), async () => { const r = await HX.Online.call('resetSave'); if (!r.error) { U.view = null; U.show('sectors'); } });
  };

  U.dailyGift = function (g, tries = 0) {
    const ready = $('nav') && !document.getElementById('splash') && !document.getElementById('gName') && !document.body.classList.contains('ingame') && !document.querySelector('.confirm');
    if (!ready) { if (tries < 400) setTimeout(() => U.dailyGift(g, tries + 1), 300); return; }
    if ($('dgift')) return;
    const glow = ['#b9c3dc', '#4da3ff', '#ffd23f', '#ff4fd8'];
    const items = [`<div class="it" style="--g:#ff4fd8"><div class="art">${U.ticket(96)}</div><b>x${g.tickets}</b><small>${t(g.tickets > 1 ? 'dg.tickets' : 'wh.ticket')}</small></div>`].concat(g.keys.map(([k, q]) => `<div class="it" style="--g:${glow[k]}"><div class="art">${Art().keyImg(k, 62)}</div><b>x${q}</b><small>${t(q > 1 ? 'dg.keys' + k : 'key.' + k)}</small></div>`));
    const d = document.createElement('div');
    d.id = 'dgift';
    d.innerHTML = `<div class="wrap"><div class="rays"></div><div class="ic">${I().gift}</div><h2>${t('dg.title')}</h2><p>${t('dg.sub')}</p><div class="row">${items.join('')}</div><small class="tap">${t('dg.tap')}</small></div>`;
    d.onclick = () => { if (d.classList.contains('out')) return; d.classList.add('out'); HX.Sound.play('ui'); setTimeout(() => d.remove(), 300); };
    document.body.appendChild(d);
    HX.Sound.play('reward');
    U.wallet();
  };
  U.quitAsk = function () {
    if (!window.hxDesktop || document.querySelector('.confirm')) return;
    U.confirm(t('dk.quitq'), () => window.hxDesktop.quit());
  };
  U.escKey = function (e) {
    if (e.key !== 'Escape' || !window.hxDesktop || document.body.classList.contains('ingame')) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA') { e.target.blur(); return; }
    const c = document.querySelectorAll('.confirm');
    if (c.length) { const no = c[c.length - 1].querySelector('[data-a="0"]'); if (no) no.click(); return; }
    const sw = $('sheetWrap');
    if (sw && !sw.classList.contains('hidden')) { U.closeSheet(); return; }
    if (!$('nav')) return;
    U.quitAsk();
  };
  window.addEventListener('keydown', e => U.escKey(e));
  U.ptr = null;
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') U.ptr = [e.clientX, e.clientY]; }, { passive: true });
  window.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') U.ptr = [e.clientX, e.clientY]; }, { passive: true });
  const typing = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
  window.addEventListener('keyup', e => { if (e.key === ' ' && !typing(e.target)) e.preventDefault(); });
  window.addEventListener('keydown', e => {
    if (e.key !== ' ' || typing(e.target) || U.kbWait) return;
    e.preventDefault();
    if (e.repeat || !U.ptr) return;
    const el = document.elementFromPoint(U.ptr[0], U.ptr[1]);
    if (!el) return;
    if (el.id === 'cv' || el.tagName === 'CANVAS') { HX.View.tapAt(U.ptr[0], U.ptr[1]); return; }
    const hit = el.closest('button, a, label, select, [data-i], [data-pl], [role="button"], .node, .xlv') || el;
    if (hit.tagName === 'SELECT' || hit.disabled) return;
    hit.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: U.ptr[0], clientY: U.ptr[1], view: window }));
  });
  U.confirm = function (msg, yes, no) {
    const d = document.createElement('div');
    d.className = 'confirm';
    d.innerHTML = `<div class="card"><p></p><div class="row2"><button class="btn ghost" data-a="0">${t('no')}</button><button class="btn primary" data-a="1">${t('yes')}</button></div></div>`;
    d.querySelector('p').textContent = msg;
    document.body.appendChild(d);
    HX.Sound.play('open', .15);
    d.querySelectorAll('button').forEach(b => b.onclick = () => { d.remove(); HX.Sound.play(b.dataset.a === '1' ? 'ui' : 'close'); if (b.dataset.a === '1') yes(); else if (no) no(); });
  };
  U.busy = function (on) { let b = $('busy'); if (!b) { b = document.createElement('div'); b.id = 'busy'; b.className = 'busy hidden'; b.innerHTML = '<div class="spin"></div>'; document.body.appendChild(b); } b.classList.toggle('hidden', !on); };
  U.fail = () => { HX.Sound.play('deny'); U.flash(t('rk.fail')); };
  U.flash = function (msg) {
    const d = document.createElement('div');
    d.className = 'toast';
    d.textContent = msg;
    d.style.top = `calc(26% + ${document.querySelectorAll('.toast').length * 48}px)`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1600);
  };

  const matName = (type, key, tier) => type === 'tile' ? t('tile.' + key) : type === 'core' ? t('core.' + key) : type === 'dust' ? HX.dustName(key, tier) : type === 'ingot' ? t('ing.' + HX.INGOT_KEYS[tier]) : type === 'mineral' ? t('m.' + HX.MINERAL_KEYS[tier]) : type === 'relic' ? t('r.' + key) : type === 'void' ? t('void') : type === 'gem' ? t('gem.' + key) : type === 'credits' ? t('credits') : '';
  const matImg = (type, key, tier, sz) => type === 'tile' ? HX.tileIcon(key, tier, sz) : type === 'core' ? Art().coreImg(key, sz) : type === 'dust' ? Art().dustImg(key, tier, sz) : type === 'ingot' ? Art().ingotImg(tier, sz) : type === 'mineral' ? Art().mineralImg(tier, sz) : type === 'relic' ? Art().relicImg(key, sz) : type === 'void' ? Art().voidImg(sz) : type === 'gem' ? Art().gemImg(key, sz) : `<i class="crw">${I().credit}</i>`;
  U.matName = matName; U.matImg = matImg;

  U.qtyHtml = (id, max) => max < 1 ? '' : `<div class="qty"><input type="range" id="${id}" min="${max === 1 ? 0 : 1}" max="${max}" step="1" value="${max}"><div class="qtyb"><button class="btn ghost sm" data-qv="${id}|1">1</button><button class="btn ghost sm" data-qv="${id}|h">${t('half')}</button><button class="btn ghost sm" data-qv="${id}|m">${t('max')}</button></div></div>`;
  U.qtyBind = function (id, max, onChange) {
    const el = $(id);
    if (!el) return () => 0;
    const set = v => { el.value = Math.max(1, Math.min(max, v)); onChange(+el.value); };
    el.oninput = () => { if (+el.value < 1) el.value = 1; onChange(+el.value); };
    $('sheet').querySelectorAll(`[data-qv^="${id}|"]`).forEach(b => b.onclick = () => { const k = b.dataset.qv.split('|')[1]; set(k === '1' ? 1 : k === 'h' ? Math.ceil(max / 2) : max); });
    onChange(+el.value);
    return () => +el.value;
  };
  U.matSheet = function (type, key, tier) {
    let s = S();
    let from = type === 'mineral' ? HX.MINERALS.map((g, i) => i).filter(i => i !== tier).sort((a, b) => s.mineral[b] - s.mineral[a])[0] : tier - 1;
    const draw = () => {
      const have = M().have(s, type, key, tier), price = M().sellPrice(type, key, tier);
      const c = from >= 0 && from !== tier ? M().craftCost(type, from, type === 'mineral' ? tier : undefined) : null;
      const srcHave = c ? M().have(s, type, key, from) : 0;
      const cmax = c ? Math.max(0, Math.min(Math.floor(srcHave / c.q), c.cr ? Math.floor(s.credits / c.cr) : Infinity, 9999)) : 0;
      const next = c ? [type, key, tier] : null;
      const pick = type === 'mineral' ? `<div class="mpick">${HX.MINERALS.map((g, i) => i === tier ? '' : `<button data-to="${i}" class="${i === from ? 'on' : ''}">${Art().mineralImg(i, 36)}<small>${HX.fmt(s.mineral[i])}</small></button>`).join('')}</div>` : '';
      $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('inventory')}</small><h2>${matName(type, key, tier)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
        <div class="mhero">${matImg(type, key, tier, 72)}<div><small>${t('youhave')}</small><b>${HX.fmt(have)}</b></div></div>
        ${next ? `<h4>${t('craft')}${type === 'mineral' ? ` <small>${t('mineralany')}</small>` : ''}</h4>${pick}<div class="craft"><div class="cfrom">${matImg(type, key, from, 44)}<b>x${c.q}</b><small class="chave">${t('youhave')} ${HX.fmt(srcHave)}</small></div><span class="cplus">+</span><div class="cfrom">${I().credit}<b>${HX.fmt(c.cr)}</b></div><span class="ceq">=</span><div class="cfrom">${matImg(...next, 44)}<b>x1</b></div></div>
          ${U.qtyHtml('crQ', cmax)}<button class="btn primary big qgo" id="crGo" ${cmax ? '' : 'disabled'}>${t('craft1')}</button>` : ''}
        <h4>${t('sellt')} <small>${I().credit} ${HX.fmt(price)} ${t('each')}</small></h4>
        ${U.qtyHtml('slQ', have)}<button class="btn ghost big qgo" id="slGo" ${have >= 1 ? '' : 'disabled'}>${t('sell')}</button>`;
      $('shClose').onclick = U.closeSheet;
      const after = msg => { HX.Sound.play('buy'); U.wallet(); if (U.tab === 'mats') U.inventory($('screen')); if (msg) U.flash(msg); draw(); };
      $('sheet').querySelectorAll('[data-to]').forEach(b => b.onclick = () => { from = +b.dataset.to; HX.Sound.play('ui'); draw(); });
      const go = async (action, body, msg) => { const r = await HX.Online.call(action, Object.assign({ type, key, tier }, body)); if (r.error) { U.fail(); return; } s = S(); after(msg(r)); };
      const cq = U.qtyBind('crQ', cmax, n => { if ($('crGo')) $('crGo').textContent = `${t('craft')} ${n}  ·  ${t('uses', { q: HX.fmt(n * c.q), c: HX.fmt(n * c.cr) })}`; });
      const sq = U.qtyBind('slQ', have, n => { $('slGo').textContent = `${t('sell')} ${HX.fmt(n)}  ·  +${HX.fmt(n * price)} ${t('credits').toLowerCase()}`; });
      if ($('crGo')) $('crGo').onclick = () => go('craft', { tier: from, times: cq(), target: type === 'mineral' ? tier : undefined }, r => '+' + r.n + ' ' + matName(...next));
      $('slGo').onclick = () => go('sell', { q: sq() }, r => '+' + HX.fmt(r.cr));
    };
    draw();
    U.openSheet();
  };

  U.chests = function (sc) {
    const s = S();
    sc.innerHTML = `<div class="chests">
      ${U.wheelHtml(s)}
      <h3 class="ttl">${t('chests')}</h3>
      <div class="chest-row">${HX.KEYS.map((_, r) => `<div class="chestc r${r}"><button class="odbtn" data-odds="${r}" title="${t('odds')}">%</button><div class="cimg">${Art().chestImg(r, 120)}</div><b>${t('chest.' + r)}</b><span class="kc">${Art().keyImg(r, 30)}<em>x${s.keys[r] || 0}</em></span>${HX.KEY_PRICE[r] ? `<button class="btn ghost sm buyk" data-buyk="${r}" ${s.credits >= HX.KEY_PRICE[r] ? '' : 'disabled'}>${t('buykey')} ${Art().keyImg(r, 20)}<em>${I().credit}${HX.fmt(HX.KEY_PRICE[r])}</em></button>` : ''}<span class="cbtn"><button class="btn ${s.keys[r] ? 'primary' : 'ghost'}" data-open="${r}" ${s.keys[r] ? '' : 'disabled'}>${t('open')}</button>${s.keys[r] > 1 ? `<button class="btn ghost" data-all="${r}">${t('openall', { n: Math.min(HX.OPEN_ALL, s.keys[r]) })}</button>` : ''}</span></div>`).join('')}</div>
      <h3 class="ttl">${t('gems')}</h3>
      <div class="gemrow">${['credits', 'loot'].map(k => `<div class="gemc">${Art().gemImg(k, 54)}<span><b>${t('gem.' + k)}</b><small>${t('gemd.' + k)}</small></span><em>x${s.gems[k]}</em></div>`).join('')}</div>
</div>`;
    U.wheelBind(sc);
    sc.querySelectorAll('[data-open]').forEach(b => b.onclick = () => U.openChest(+b.dataset.open));
    sc.querySelectorAll('[data-buyk]').forEach(b => b.onclick = () => { const r = +b.dataset.buyk; U.confirm(t('buykeyq', { k: t('key.' + r), c: HX.fmt(HX.KEY_PRICE[r]) }), async () => { const x = await HX.Online.call('buykey', { rar: r }); if (x.error) { U.fail(); return; } HX.Sound.play('reward'); U.wallet(); U.chests(sc); }); });
    sc.querySelectorAll('[data-all]').forEach(b => b.onclick = () => U.openChest(+b.dataset.all, true));
    sc.querySelectorAll('[data-odds]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.oddsSheet(+b.dataset.odds); });
  };
  U.openChest = async function (r, all) {
    const x = await HX.Online.call('chest', all ? { rar: r, all: true } : { rar: r }), s = S(), res = x.items;
    if (!res) { U.fail(); return; }
    HX.Sound.play('chest');
    const d = document.createElement('div');
    d.className = 'confirm reveal';
    d.innerHTML = `<div class="card"><div class="cimg shake">${Art().chestImg(r, 140)}</div><h3>${t('chest.' + r)}${x.n > 1 ? '  x' + x.n : ''}</h3><div class="loot rwd hidden">${res.map(x => `<div class="lt ${x.type === 'gem' ? 'g' : ''}" title="${matName(x.type, x.key, x.tier)}">${matImg(x.type, x.key, x.tier, 40)}<b>${x.type === 'credits' ? '+' + HX.fmt(x.q) : 'x' + x.q}</b></div>`).join('')}</div><div class="row2"><button class="btn ghost" data-a="0">${t('close')}</button><button class="btn primary" data-a="1" ${s.keys[r] ? '' : 'disabled'}>${all && s.keys[r] > 1 ? t('openall', { n: Math.min(HX.OPEN_ALL, s.keys[r]) }) : t('openagain')}</button></div></div>`;
    document.body.appendChild(d);
    setTimeout(() => { const im = d.querySelector('.cimg'); im.classList.remove('shake'); im.innerHTML = Art().chestImg(r, 140, 1); d.querySelector('.rwd').classList.remove('hidden'); HX.Sound.play('reveal'); }, 650);
    d.querySelector('[data-a="0"]').onclick = () => { d.remove(); U.wallet(); if (U.tab === 'chests') U.chests($('screen')); };
    d.querySelector('[data-a="1"]').onclick = () => { d.remove(); U.wallet(); if (U.tab === 'chests') U.chests($('screen')); U.openChest(r, all); };
  };

  const left = ms => { const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60; return h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : `${h} h ${m} min`; };
  const modeChip = m => `<span class="mchip ${m}">${m === 'h' ? I().flame : I().star} ${t('mode.' + m)}</span>`;
  U.ttl = id => { id = HX.TITLES.includes(id) ? id : 'rookie'; return `<span class="tt r${HX.TITLE_RAR[id] || 0}">${t('ttl.' + id)}</span>`; };
  U.ttlEl = (el, id) => { el.textContent = t('ttl.' + (id || 'rookie')); el.className = 'tt r' + (HX.TITLE_RAR[id || 'rookie'] || 0); };
  U.avatar = (name, frame, size = 44) => `<span class="avatar fr-${String(frame || 'basic').replace(/[^a-z0-9_-]/gi, '')}" style="--s:${size | 0}px"><b>${HX.Community.esc(String(name || '?').trim().charAt(0).toUpperCase())}</b></span>`;
  U.events = function (sc) {
    const s = S(), O = HX.Online, R = HX.Ranked, cur = R.current();
    const evCard = base => {
      const ev = R.board(base + ':h'), L = HX.LEVELS.find(x => x.id === ev.level);
      return `<div class="evc ev-${ev.kind}"><div class="evh"><small>${t('ev.' + ev.kind)}</small><span class="evt">${I().wave} ${left(R.ends(ev.kind) - Date.now())}</span>${U.infoBtn('events')}</div>
        <div class="evl">${Art().enemyImg(L.main, 44)}<div><b>${ev.level}  ${t('lv.' + ev.level)}</b><div class="evm">${U.modsHtml(ev.mods)}</div></div>${!(s.evDone || {})[base] ? `<span class="evx">${I().credit}<b>x${HX.EV_FIRST}</b><small>${t('ev.x3')}</small></span>` : ''}<span class="evrw" title="${t('ev.top5')}">${I().trophy}${HX.EV_PRIZE[ev.kind][0].map(([k, q]) => `<span>${Art().keyImg(k, 26)}${q > 1 ? `<em>x${q}</em>` : ''}</span>`).join('')}</span></div>
        ${['h', 'f'].map(m => `<div class="evmode">${modeChip(m)}<small data-me="${base}:${m}"></small><button class="btn ghost sm" data-board="${base}" data-mode="${m}">${I().trophy}</button><button class="btn primary sm" data-play="${base}:${m}">${I().play}</button></div>`).join('')}</div>`;
    };
    const lv = HX.LEVELS.filter((L, i) => !L.tutorial && M().unlocked(s, i));
    const D = M().daily(s), Q = M().quick(s);
    sc.innerHTML = `<div class="events">
      <div class="dsec"><h3 class="ttl qttl">${t('quick')}<small id="qLeft"></small></h3><div class="dailies quick">${Q.list.map((c, i) => { const r = M().quickReward(s, c); return `<div class="daily ${c.claimed ? 'claimed' : c.done ? 'ready' : ''}"><span class="dt-ic"><i>${({ kills: I().barrage, waves: I().wave, duel: I().duel, energized: Art().keyImg(0, 26), boss: Art().enemyImg('monolith', 30), mine: Art().mineralImg(0, 30) })[c.type]}</i></span><span class="dt-tx"><b>${t('ql.' + c.type, { n: HX.fmt(c.need) })}</b><span class="xpb"><i style="width:${c.have / c.need * 100}%"></i></span><small>${HX.fmt(c.have)} / ${HX.fmt(c.need)}</small></span><span class="dt-rw">${r.type === 'key' ? Art().keyImg(0, 26) : r.type === 'dust' ? Art().dustImg(r.k, 0, 26) : `<i class="qcr">${I().credit}</i>`}<small>${r.type === 'credits' ? HX.fmt(r.q) : 'x' + r.q}</small></span>${c.claimed ? `<em>${I().check}</em>` : `<button class="btn ${c.done ? 'primary' : 'ghost'} sm" data-qclaim="${i}" ${c.done ? '' : 'disabled'}>${t('claim')}</button>`}</div>`; }).join('')}</div></div>
      <div class="dsec"><h3 class="ttl">${t('daily')}</h3>
      <div class="dailies">${D.list.map((c, i) => { const r = M().dailyReward(s, c); return `<div class="daily ${c.claimed ? 'claimed' : c.done ? 'ready' : ''}"><span class="dt-ic">${c.type === 'kill' ? Art().towerImg(c.k, 1, null, 34) : c.type === 'mine' ? Art().mineralImg(0, 34) : c.type === 'dust' ? Art().dustImg('drone', 0, 34) : c.type === 'energized' ? Art().keyImg(0, 34) : c.type === 'boss' ? Art().enemyImg('monolith', 34) : `<i>${c.type === 'endless' ? I().inf : c.type === 'win' ? I().star : c.type === 'duel' ? I().duel : I().wave}</i>`}</span><span class="dt-tx"><b>${t('dl.' + c.type, { n: HX.fmt(c.need), k: c.k ? t('t.' + c.k) : '' })}</b><span class="xpb"><i style="width:${c.have / c.need * 100}%"></i></span><small>${HX.fmt(c.have)} / ${HX.fmt(c.need)}</small></span><span class="dt-rw">${r.key >= 0 ? Art().keyImg(r.key, 26) : ''}<small>${I().credit}${HX.fmt(r.credits)}</small></span>${c.claimed ? `<em>${I().check}</em>` : `<button class="btn ${c.done ? 'primary' : 'ghost'} sm" data-claim="${i}" ${c.done ? '' : 'disabled'}>${t('claim')}</button>`}</div>`; }).join('')}${(() => { const n = D.list.filter(c => c.claimed).length, all = D.list.length; return `<div class="daily dbonus ${D.bonus ? 'claimed' : ''}"><span class="dt-ic">${Art().keyImg(HX.DAILY_BONUS, 34)}</span><span class="dt-tx"><b>${t('dl.bonus')}</b><span class="xpb"><i style="width:${n / all * 100}%"></i></span><small>${n} / ${all}</small></span>${D.bonus ? `<em>${I().check}</em>` : ''}</div>`; })()}</div></div>
      <div class="evgrid">${evCard(cur.daily)}${evCard(cur.weekly)}</div>
      <div id="globalBox">${[['f', 'g:all', 'ev.global'], ['h', 'g:hell', 'ev.ghell']].map(([m, b, k]) => `<div class="evc global ${m === 'h' ? 'ghell' : ''}"><div class="evh"><small>${t(k)}</small><span class="evt">${I().wave} ${left(R.ends('weekly') - Date.now())}</span>${U.infoBtn('global')}</div><p class="gsub">${t('ev.prg')}</p><div class="gtop" id="gTop${m}"></div><div class="evmode">${I().trophy}<small id="gMine${m}">${t('ev.loading')}</small><button class="btn ghost sm" data-gb="${m}">${I().trophy}</button></div></div>`).join('')}</div></div>`;
    sc.querySelectorAll('[data-gb]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.globalSheet(b.dataset.gb); });
    const tick = () => { const el = $('qLeft'); if (!el) { clearInterval(U.qTimer); return; } const ms = Q.ends - Date.now(); if (ms <= 0) { clearInterval(U.qTimer); HX.Online.call('daily').then(() => { if (U.tab === 'events') U.events(sc); }); return; } el.textContent = t('qleft', { m: Math.floor(ms / 60000), s: String(Math.floor(ms / 1000) % 60).padStart(2, '0') }); };
    clearInterval(U.qTimer); U.qTimer = setInterval(tick, 1000); tick();
    sc.querySelectorAll('[data-qclaim]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await HX.Online.call('qclaim', { i: +b.dataset.qclaim }), r = x.reward; if (r) { HX.Sound.play('reward'); U.flash(r.type === 'credits' ? '+' + HX.fmt(r.q) + ' ' + t('credits') : r.type === 'key' ? t('key.0') + ' +1' : HX.dustName(r.k, 0) + ' +' + r.q); U.wallet(); U.events(sc); } else b.disabled = false; });
    sc.querySelectorAll('[data-claim]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await HX.Online.call('claim', { i: +b.dataset.claim }), r = x.reward; if (r) { HX.Sound.play('reward'); U.flash((r.key >= 0 ? t('key.' + r.key) + '  ' : '') + '+' + HX.fmt(r.credits) + (r.bonus >= 0 ? '  ' + t('dl.bonusgot', { k: t('key.' + r.bonus) }) : '')); U.wallet(); U.events(sc); } });
    for (const [m, b] of [['f', 'g:all'], ['h', 'g:hell']]) {
      O.top(b, 5).then(rows => {
        const el = $('gTop' + m);
        if (!el || !rows || !rows.length) return;
        el.innerHTML = rows.map((r, i) => `<div class="gp p${i + 1}"><em>${i + 1}</em>${U.avatar(r.name, r.frame, i === 0 ? 44 : 34)}<span class="gn"><b></b><small></small></span>${U.keysHtml(U.prizeFor('global', i + 1), i === 0 ? 26 : 22)}<strong>${HX.fmt(r.wave)}<small>${t('ev.pts')}</small></strong></div>`).join('');
        el.querySelectorAll('.gp').forEach((g, i) => { g.querySelector('.gn b').textContent = rows[i].name || '?'; U.ttlEl(g.querySelector('.gn small'), rows[i].title); });
      }).catch(() => { });
      O.mine(b).then(x => { const el = $('gMine' + m); if (el) el.textContent = x ? t('ev.gmine', { w: x.wave, r: x.rank }) : t(m === 'h' ? 'ev.gnoneh' : 'ev.gnone'); }).catch(() => { });
    }
    sc.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); const ev = R.board(b.dataset.play); HX.Play.start(HX.LEVELS.findIndex(L => L.id === ev.level), { ranked: ev }); });
    sc.querySelectorAll('[data-board]').forEach(b => b.onclick = () => { HX.Sound.play('ui'); U.boardSheet(b.dataset.board, b.dataset.mode); });
    sc.querySelectorAll('[data-me]').forEach(el => O.mine(el.dataset.me).then(m => { const md = el.dataset.me.slice(-1); el.innerHTML = m ? (el.tagName === 'I' ? `${md === 'h' ? I().flame : I().star}${m.wave} #${m.rank}` : t('ev.mine', { w: m.wave, r: m.rank })) : (el.tagName === 'SMALL' ? t('ev.none') : ''); }).catch(() => { }));
  };
  U.boardSheet = async function (base, mode = 'h') {
    const O = HX.Online, id = base + ':' + mode, ev = HX.Ranked.board(id);
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('ev.' + ev.kind)}  ·  ${ev.level}  ${t('lv.' + ev.level)}</small><h2>${t('ev.board')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="seg sm bmode">${['h', 'f'].map(m => `<button data-m="${m}" class="${m === mode ? 'on' : ''}">${m === 'h' ? I().flame : I().star} ${t('mode.' + m)}</button>`).join('')}</div>
      <div class="board" id="boardList"><p class="muted">${t('ev.loading')}</p></div>
      <div class="sh-actions"><button class="btn primary big" id="bPlay">${I().play} ${t('play')}  ·  ${t('mode.' + mode)}</button></div>`;
    $('shClose').onclick = U.closeSheet;
    $('sheet').querySelectorAll('[data-m]').forEach(b => b.onclick = () => U.boardSheet(base, b.dataset.m));
    $('bPlay').onclick = () => { U.closeSheet(); HX.Play.start(HX.LEVELS.findIndex(L => L.id === ev.level), { ranked: ev }); };
    U.openSheet();
    try {
      const rows = await O.top(id, 50), me = O.auth().user.id, mine = await O.mine(id);
      const list = rows.map((r, i) => Object.assign({ rank: i + 1 }, r));
      if (mine && mine.rank > rows.length) list.push(Object.assign({ rank: mine.rank, user_id: me, name: O.profile && O.profile.name, title: O.profile && O.profile.title, frame: O.profile && O.profile.frame }, mine));
      $('boardList').innerHTML = list.length ? list.map(r => `<div class="brow ${r.user_id === me ? 'me' : ''} ${r.rank <= 3 ? 'p' + r.rank : ''}"><em>#${r.rank}</em>${U.avatar(r.name, r.frame, 34)}<span class="bn"><b></b><small></small></span>${ev.kind === 'level' ? '' : U.keysHtml(U.prizeFor(ev.kind, r.rank))}<span>${t('wave')} ${r.wave}</span></div>`).join('') : `<p class="muted">${t('ev.empty')}</p>`;
      $('boardList').querySelectorAll('.brow').forEach((el, i) => { el.querySelector('.bn b').textContent = list[i].name || ''; U.ttlEl(el.querySelector('.bn small'), list[i].title); });
    } catch (e) { $('boardList').innerHTML = `<p class="muted">${t('rk.fail')}</p>`; }
  };
  U.globalSheet = async function (m = 'f') {
    const O = HX.Online, b = m === 'h' ? 'g:hell' : 'g:all';
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t(m === 'h' ? 'ev.gsubh' : 'ev.gsub')}</small><h2>${t(m === 'h' ? 'ev.ghell' : 'ev.global')}</h2></div><button class="x" id="shClose">${I().close}</button></div><div class="board" id="boardList"><p class="muted">${t('ev.loading')}</p></div>`;
    $('shClose').onclick = U.closeSheet;
    U.openSheet();
    try {
      const rows = await O.top(b, 50), me = O.auth().user.id, mine = await O.mine(b);
      const list = rows.map((r, i) => Object.assign({ rank: i + 1 }, r));
      if (mine && mine.rank > rows.length) list.push(Object.assign({ rank: mine.rank, user_id: me, name: O.profile && O.profile.name, title: O.profile && O.profile.title, frame: O.profile && O.profile.frame }, mine));
      $('boardList').innerHTML = list.length ? list.map(r => `<div class="brow ${r.user_id === me ? 'me' : ''} ${r.rank <= 3 ? 'p' + r.rank : ''}"><em>#${r.rank}</em>${U.avatar(r.name, r.frame, 34)}<span class="bn"><b></b><small></small></span>${U.keysHtml(U.prizeFor('global', r.rank))}<span>${HX.fmt(r.wave)} ${t('ev.pts')}</span></div>`).join('') : `<p class="muted">${t('ev.empty')}</p>`;
      $('boardList').querySelectorAll('.brow').forEach((el, i) => { el.querySelector('.bn b').textContent = list[i].name || ''; U.ttlEl(el.querySelector('.bn small'), list[i].title); });
    } catch (e) { $('boardList').innerHTML = `<p class="muted">${t('rk.fail')}</p>`; }
  };
  U.tileSheet = function (k, r) {
    const draw = () => {
      const s = S(), n = (s.tiles || []).filter(x => x.k === k && x.r === r).length, rr = HX.TILE_RAR[r], canMerge = r < HX.TILE_RAR.length - 1 && n >= HX.TILE_MERGE;
      if (!n) { U.closeSheet(); return; }
      $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('rar.' + r)}</small><h2>${t('tile.' + k)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
        <div class="mhero">${HX.tileIcon(k, r, 72)}<div><b>+${Math.round(HX.TILES[k].val[r] * 100)}%</b><small>${t('tiled.' + k)}</small><small>${t(rr.runs === 1 ? 'tilelast1' : 'tilelast', { n: rr.runs })}</small><small>${t('tileown', { n })}</small></div></div>
        <p class="muted">${t('tilehow')}</p>
        ${r < HX.TILE_RAR.length - 1 ? `<h4>${t('tilemerge', { n: HX.TILE_MERGE })}</h4><div class="mergerow">${HX.tileIcon(k, r, 40)}<b>x${HX.TILE_MERGE}</b><i class="eq">=</i>${HX.tileIcon(k, r + 1, 40)}<b>x1</b><span></span><button class="btn primary" id="tMerge" ${canMerge ? '' : 'disabled'}>${t('merge')}</button></div>` : ''}
        <h4>${t('sell')} <small>${I().credit} ${HX.fmt(rr.sell)} ${t('each')}</small></h4>${U.qtyHtml('tsQ', n)}<button class="btn ghost big qgo" id="tSellGo">${t('sell')}</button>`;
      $('shClose').onclick = U.closeSheet;
      const done = () => { U.wallet(); if (U.tab === 'mats') U.inventory($('screen')); draw(); };
      if ($('tMerge')) $('tMerge').onclick = async () => { const x = await HX.Online.call('tilemerge', { k, r }); if (x.error) { U.fail(); return; } HX.Sound.play('buy'); U.flash(t('merged', { k: t('tile.' + k), r: t('rar.' + (r + 1)) })); done(); };
      const sell = q => U.confirm(t('sellq', { n: q, c: HX.fmt(rr.sell * q) }), async () => { const x = await HX.Online.call('tilesell', { k, r, n: q }); if (x.error) { U.fail(); return; } HX.Sound.play('ui'); done(); });
      const tq = U.qtyBind('tsQ', n, q => { $('tSellGo').textContent = `${t('sell')} ${q}  ·  +${HX.fmt(q * rr.sell)} ${t('credits').toLowerCase()}`; });
      $('tSellGo').onclick = () => sell(tq());
    };
    draw();
    U.openSheet();
  };
  U.oddsSheet = function (rar) {
    const s = S(), sec = M().topSector(s), rw = HX.SECTORS[sec].reward;
    const ic = { dust: () => Art().dustImg(HX.LEVELS.find(L => !L.tutorial).main, 2, 34), ingot: e => Art().ingotImg(e.tier, 34), mineral: () => Art().mineralImg(0, 34), credits: () => I().credit, gem: e => Art().gemImg(e.key || 'credits', 34), relic: () => Art().relicImg(HX.LEVELS.find(L => !L.tutorial).boss, 34), core: () => Art().coreImg('pulse', 34), tile: e => HX.tileIcon('dmg', e.rar[e.rar.length - 1][0], 34), void: () => Art().voidImg(34) };
    const rows = HX.CHEST_LOOT[rar].filter(e => e.need !== 'void' || M().voidOpen(s)).map(e => {
      const [lo, hi] = e.q ? e.q({ sec, rw }) : [1, 1], a = Math.max(1, Math.round(lo)), b = Math.max(1, Math.round(hi)), p = e.p === undefined ? 1 : e.p;
      const name = e.t === 'gem' && e.key ? t('gem.' + e.key) : e.t === 'dust' || e.t === 'ingot' ? t('odds.' + e.t) + ' ' + t('tier', { n: e.tier + 1 }) : t('odds.' + e.t);
      const sub = e.t === 'tile' ? e.rar.map(([r, w]) => `${t('rar.' + r)} ${Math.round(w * 100)}%`).join('  ·  ') : '';
      return `<div class="odr">${ic[e.t](e)}<span><b>${(e.n || 1) > 1 && b > 1 ? e.n + ' x ' : ''}${name}</b>${sub ? `<small>${sub}</small>` : ''}</span><em>${a === b ? 'x' + HX.fmt(a * (b === 1 ? e.n || 1 : 1)) : t('range', { a: HX.fmt(a), b: HX.fmt(b) })}</em><i class="${p < 1 ? '' : 'sure'}">${p < 1 ? Math.round(p * 100) + '%' : t('always')}</i></div>`;
    }).join('');
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('odds')}</small><h2>${t('chest.' + rar)}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="mhero">${Art().chestImg(rar, 72)}<div><small>${t('oddsd', { s: sec })}</small></div></div><div class="odl">${rows}</div>`;
    $('shClose').onclick = U.closeSheet;
    U.openSheet();
  };
  U.surgeLeft = sg => { const m = Math.max(0, Math.ceil((sg.until - Date.now()) / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
  U.surgePill = function () {
    const el = $('spill');
    if (!el) return;
    const sg = HX.surgeAt(Date.now());
    if (el.dataset.slot !== String(sg.slot)) { el.dataset.slot = sg.slot; el.innerHTML = `<span class="sgi">${Art().dustImg(sg.dust, 2, 26)}<b>x${sg.dm}</b></span><span class="sgi">${Art().mineralImg(sg.min, 24)}<b>x${sg.mm}</b></span><small id="sgT"></small>`; }
    const tt = $('sgT'); if (tt) tt.textContent = U.surgeLeft(sg);
    const cx = $('cxpill'), cu = (HX.save && HX.save.cx2) || 0; if (cx) { cx.classList.toggle('hidden', cu <= Date.now()); if (cu > Date.now()) cx.innerHTML = `${I().credit}<b>x2</b><small>${U.surgeLeft({ until: cu })}</small>`; }
  };
  U.surgeSheet = function () {
    const sg = HX.surgeAt(Date.now()), lv = HX.LEVELS.filter(L => !L.tutorial && !L.exp && L.main === sg.dust), ml = HX.LEVELS.filter(L => !L.tutorial && L.sector === sg.min + 1);
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('sg.sub', { t: U.surgeLeft(sg) })}</small><h2>${t('sg.title')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <div class="sgcards"><div class="sgc d"><div class="sgimg">${[0, 1, 2].map(r => Art().dustImg(sg.dust, r, 44)).join('')}</div><b>x${sg.dm}</b><span>${t('sg.dust', { k: HX.dustName(sg.dust, 0) })}</span><small>${t('sg.where')} ${lv.map(L => L.id).join(', ')}</small></div>
      <div class="sgc m"><div class="sgimg">${Art().mineralImg(sg.min, 52)}</div><b>x${sg.mm}</b><span>${t('sg.min', { k: t('m.' + HX.MINERAL_KEYS[sg.min]) })}</span><small>${t('sg.mwhere', { s: sg.min + 1 })}</small></div></div>
      <p class="muted">${t('sg.note', { h: HX.SURGE.hours })}</p>`;
    $('shClose').onclick = U.closeSheet;
    U.openSheet();
  };
  U.appPromo = function () {
    const old = document.getElementById('apmod');
    if (old) old.remove();
    const d = document.createElement('div');
    d.id = 'apmod';
    d.className = 'apmod';
    d.innerHTML = `<div class="apcard"><div class="aphero"><span class="aptag"></span><button class="apcx" id="apcX">${I().close}</button>
      <i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i><i class="spark s4"></i>
      <div class="apphone"><div class="apscr"><i class="apcam"></i><img src="assets/icon.svg" alt=""><b>HEXLINE</b></div></div></div>
      <div class="apbody"><h2></h2><p class="apsub"></p>
      <div class="apfeat">${[['landscape', 'f1'], ['sync', 'f2'], ['download', 'f3']].map(([ic, k]) => `<div><i>${I()[ic]}</i><span><b data-k="ap.${k}"></b><small data-k="ap.${k}d"></small></span></div>`).join('')}</div>
      <div class="aplink"><span>hexline.novafox.fr</span><button id="apCopy"></button></div><small class="aphint"></small>
      <button class="apgo" id="apGo"></button></div></div>`;
    d.querySelector('.aptag').textContent = t('ap.new');
    d.querySelector('h2').textContent = t('ap.title');
    d.querySelector('.apsub').textContent = t('ap.sub');
    d.querySelectorAll('[data-k]').forEach(el => { el.textContent = t(el.dataset.k); });
    d.querySelector('#apCopy').textContent = t('ap.copy');
    d.querySelector('.aphint').textContent = t('ap.hint');
    d.querySelector('#apGo').textContent = t('ap.go');
    document.body.appendChild(d);
    const close = () => { d.classList.add('out'); setTimeout(() => d.remove(), 200); };
    d.onclick = e => { if (e.target === d) close(); };
    $('apcX').onclick = close;
    $('apGo').onclick = () => { HX.Sound.play('ui'); close(); };
    $('apCopy').onclick = async () => {
      try { await navigator.clipboard.writeText('https://hexline.novafox.fr'); } catch (e) { }
      $('apCopy').textContent = t('ap.copied');
      HX.Sound.play('ui');
      setTimeout(() => { if ($('apCopy')) $('apCopy').textContent = t('ap.copy'); }, 1600);
    };
  };
  U.rvShow = () => M().reviewOk(S()) && !S().seen.rvHide;
  U.reportSheet = function () {
    let kind = 'bug';
    const left = () => Math.max(0, 300000 - (Date.now() - (+localStorage.getItem('hexline.rp') || 0)));
    const draw = () => {
      const w = left();
      $('sheet').innerHTML = `<div class="sh-head"><div><h2>${t('rp.title')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
        <p class="muted">${t('rp.d')}</p>
        ${U.rvShow() ? `<div class="rvbox">${I().chest}<span><b>${t('rv.title')}</b><small>${(rw => t('rv.d', { c: HX.fmt(rw.credits), k: t('key.' + rw.key), g: t('gem.' + rw.gem) }))(M().reviewReward(S()))}</small></span><button class="x" id="rvHide" title="${t('close')}">${I().close}</button></div>` : ''}
        <div class="seg rpkind">${['bug', 'idea', 'review'].map(k => `<button data-k="${k}" class="${kind === k ? 'on' : ''}">${t('rp.' + k)}</button>`).join('')}</div>
        <textarea class="rptext" id="rpText" maxlength="1000" placeholder="${t('rp.ph' + kind)}"></textarea>
        <small class="muted" id="rpN">0 / 1000</small>
        <div class="sh-actions"><button class="btn primary big" id="rpSend" ${w ? 'disabled' : ''}>${w ? t('rp.wait', { m: Math.ceil(w / 60000) }) : t('rp.send')}</button></div>`;
      $('shClose').onclick = U.closeSheet;
      const ta = $('rpText');
      ta.value = U.rpDraft || '';
      $('rpN').textContent = ta.value.length + ' / 1000';
      ta.oninput = () => { U.rpDraft = ta.value; $('rpN').textContent = ta.value.length + ' / 1000'; };
      $('sheet').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; draw(); });
      if ($('rvHide')) $('rvHide').onclick = () => { const s = S(); s.seen.rvHide = true; M().save(s); U.wallet(); draw(); };
      $('rpSend').onclick = async () => {
        const text = ta.value.trim();
        if (text.length < 5) { U.flash(t('rp.short')); return; }
        $('rpSend').disabled = true;
        const info = `${HX.Play.G ? 'level ' + HX.Play.G.def.id + ' wave ' + HX.Play.G.w + ' · ' : ''}${innerWidth}x${innerHeight} · ${navigator.userAgent}`;
        const r = await HX.Online.call('report', { kind, text, info });
        if (r.error === 'cooldown') { localStorage.setItem('hexline.rp', Date.now() - 300000 + (r.wait || 300) * 1000); draw(); return; }
        if (r.error) { U.fail(); $('rpSend').disabled = false; return; }
        localStorage.setItem('hexline.rp', Date.now()); U.rpDraft = '';
        HX.Sound.play(r.reward ? 'reward' : 'buy'); U.flash(r.reward ? t('rv.got', { c: HX.fmt(r.reward.credits) }) : t('rp.thanks')); U.closeSheet(); U.wallet();
      };
    };
    draw();
    U.openSheet();
  };
  U.adminPanel = async function () {
    const box = $('admBox');
    const r = await HX.Online.call('admin', { op: 'list' });
    if (!$('admBox')) return;
    if (r.error) { box.innerHTML = `<p class="muted">${t('rk.fail')}</p>`; return; }
    const list = r.players || [], on = await HX.Online.call('online'), onl = on.list || [];
    if (!$('admBox')) return;
    box.innerHTML = `<div class="admstats" id="admStats"><button class="btn ghost big" id="admStGo">${I().trophy} ${t('adm.stats')}</button></div><h3 class="ttl">${t('adm.online', { n: onl.length })}</h3><div class="admonl">${onl.length ? onl.map(p => `<div class="admo"><i></i><b>${HX.Community.esc(p.name || '?')}</b>${U.ttl(p.title || 'rookie')}<small>${t('cm.ago', { n: Math.max(0, Math.round((Date.now() - new Date(p.seen_at)) / 60000)) })}</small></div>`).join('') : `<p class="muted">${t('adm.nobody')}</p>`}</div>
      <div class="admall"><h3 class="ttl">${t('adm.all')}</h3><textarea class="rptext" id="admAll" maxlength="500" placeholder="${t('adm.msgph')}"></textarea><button class="btn primary" id="admAllGo">${t('adm.sendall', { n: list.length })}</button></div>
      <button class="btn ghost big" id="admGiveAll">${I().chest} ${t('adm.giveall', { n: list.length })}</button>
      <h3 class="ttl">${t('adm.players', { n: list.length })}</h3><input class="namein" id="admQ" placeholder="${t('adm.search')}">
      <div class="admlist" id="admList">${list.map((p, i) => `<button class="admp" data-p="${i}"><b></b><small>${I().star} ${p.stars}  ·  ${I().credit} ${HX.fmt(p.credits)}  ·  ${t('pl.runs')} ${p.runs}${p.updated ? '  ·  ' + new Date(p.updated).toLocaleDateString(HX.lang) : ''}</small></button>`).join('')}</div>`;
    box.querySelectorAll('.admp').forEach(b => { b.querySelector('b').textContent = list[+b.dataset.p].name; b.onclick = () => U.adminSheet(list[+b.dataset.p]); });
    $('admGiveAll').onclick = () => U.adminSheet({ id: 'all', name: t('adm.everyone'), n: list.length });
    $('admStGo').onclick = () => U.adminStats();
    $('admQ').oninput = () => { const q = $('admQ').value.toLowerCase(); box.querySelectorAll('.admp').forEach(b => b.classList.toggle('hidden', !list[+b.dataset.p].name.toLowerCase().includes(q))); };
    $('admAllGo').onclick = () => { const text = $('admAll').value.trim(); if (text.length < 2) return; U.confirm(t('adm.sendallq', { n: list.length }), async () => { const x = await HX.Online.call('admin', { op: 'msg', target: 'all', text }); if (x.error) { U.fail(); return; } $('admAll').value = ''; U.flash(t('adm.sent', { n: x.n })); }); };
  };
  U.adminStats = async function () {
    const el = $('admStats');
    el.innerHTML = '<div class="spinwrap"><div class="spin"></div></div>';
    const r = await HX.Online.call('admin', { op: 'stats' });
    if (!$('admStats')) return;
    if (r.error || !r.stats) { el.innerHTML = `<p class="muted">${t('rk.fail')}</p>`; return; }
    const x = r.stats, card = (l, v, sub) => `<div class="stc"><small>${l}</small><b>${v}</b>${sub ? `<em>${sub}</em>` : ''}</div>`;
    const bars = (title, rows, fmt = v => HX.fmt(v)) => { const mx = Math.max(1, ...rows.map(r => r[1])); return `<div class="stb"><h4>${title}</h4>${rows.length ? rows.map(([k, v]) => `<div class="stbr"><span>${k}</span><i><s style="width:${(v / mx * 100).toFixed(1)}%"></s></i><b>${fmt(v)}</b></div>`).join('') : `<p class="muted">${t('adm.nodata')}</p>`}</div>`; };
    const uTot = Object.values(x.use).reduce((a, b) => a + b, 0) || 1;
    const node = id => { const n = HX.LAB_TREE.find(o => o.id === id); return n ? U.nodeName('lab', n) : id; };
    el.innerHTML = `<h3 class="ttl">${t('adm.stats')}</h3>
      <div class="stcards">${card(t('st.players'), x.players, t('st.act', { a: x.act1, b: x.act7 }))}${card(t('st.runs'), HX.fmt(x.runs), t('st.perp', { n: x.avgRuns }))}${card(t('st.avgcr'), HX.fmt(x.avgCr), t('st.held', { n: HX.fmt(x.avgCredits) }))}${card(t('st.time'), x.avgTime + ' h', '')}${card(t('st.stars'), x.avgStars, t('st.lab', { n: x.avgLab }))}${card(t('mode.h'), x.h.avg, t('st.best', { n: x.h.max, c: x.h.n }))}${card(t('mode.f'), x.f.avg, t('st.best', { n: x.f.max, c: x.f.n }))}${card(t('st.chests'), HX.fmt(x.chests), t('st.perp', { n: x.avgChests }))}${card(t('st.keys'), x.keys.map((q, i) => `${Art().keyImg(i, 16)}${HX.fmt(q)}`).join(' '), '')}${card(t('gems'), `${HX.fmt(x.gems[0])} / ${HX.fmt(x.gems[1])}`, '')}${card(t('wh.ticket'), `${U.ticket(34)} ${HX.fmt(x.tickets)}`, t('st.spins', { n: x.spins }))}${card(t('st.duels'), HX.fmt(x.duelW), t('st.ev', { n: HX.fmt(x.evRuns) }))}</div>
      <div class="stgrid">${bars(t('st.use') + ' · ' + t('st.usenote'), Object.entries(x.use).sort((a, b) => b[1] - a[1]).map(([k, v]) => [t('t.' + k), v]), v => Math.round(v / uTot * 100) + '%')}
      ${bars(t('st.lv'), x.lv)}${bars(t('st.reach'), x.reach)}${bars(t('st.sect'), Object.entries(x.sect).map(([k, v]) => [t('sector') + ' ' + k, v]))}${bars(t('st.labtop'), x.lab.map(([k, v]) => [node(k), v]))}</div>`;
  };
  U.ticket = (w, glow = true) => { const id = 'tk' + (U.tkN = (U.tkN || 0) + 1), h = Math.round(w * .56); return `<svg class="tkt" width="${w}" height="${h}" viewBox="-6 -6 172 96"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fd8"/><stop offset=".5" stop-color="#a78bff"/><stop offset="1" stop-color="#35e0ff"/></linearGradient></defs><path d="M10 4 H150 a6 6 0 0 0 6 6 V34 a8 8 0 0 0 0 16 V74 a6 6 0 0 0 -6 6 H10 a6 6 0 0 0 -6 -6 V50 a8 8 0 0 0 0 -16 V10 a6 6 0 0 0 6 -6Z" fill="#160d33" stroke="url(#${id})" stroke-width="5"/><path d="M112 13 V71" stroke="url(#${id})" stroke-width="3" stroke-dasharray="5 5"/><text x="60" y="52" font-size="25" font-weight="900" text-anchor="middle" fill="#fff" stroke="url(#${id})" stroke-width="1" font-family="inherit">SPIN</text><path transform="translate(134 42)" d="M0 -14 L12 -5 L8 11 L-8 11 L-12 -5Z" fill="none" stroke="url(#${id})" stroke-width="3.5" stroke-linejoin="round"/></svg>`; };
  const NEON = ['#ff4fd8', '#35e0ff', '#a78bff', '#3dff9a', '#ffd23f', '#ff9a3c'];
  const imgSrc = h => (h.match(/src="([^"]+)"/) || [])[1] || '';
  const segCol = (w, i) => w.jackpot ? '#ff4fd8' : NEON[i % NEON.length];
  U.wheelSvg = function (s) {
    const W = HX.WHEEL, n = W.length, seg = 360 / n, sec = M().topSector(s), rw = HX.SECTORS[sec].reward;
    const P = (a, r) => [(Math.sin(a * Math.PI / 180) * r).toFixed(2), (-Math.cos(a * Math.PI / 180) * r).toFixed(2)];
    const nest = (svg, c, sz) => `<g style="color:${c}">${svg.replace('<svg ', `<svg x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" `)}</g>`;
    const img = (h, sz) => `<image href="${imgSrc(h)}" x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}"/>`;
    const icon = (w, c) => w.k === 'credits' ? nest(I().credit, '#5ef0c8', 20) : w.k === 'key' ? img(Art().keyImg(w.r, 52), 24) : w.k === 'gem' ? img(Art().gemImg(w.g, 52), 23) : w.k === 'dust' ? img(Art().dustImg('drone', 2, 52), 23) : w.k === 'mineral' ? img(Art().mineralImg(Math.max(0, sec - 1), 52), 23) : w.k === 'tile' ? `<rect x="-8.5" y="-8.5" width="17" height="17" rx="4" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M0 -4.5 L1.6 -1.2 L5 0 L1.6 1.2 L0 4.5 L-1.6 1.2 L-5 0 L-1.6 -1.2Z" fill="${c}"/>` : `<text y="4.5" font-size="13" text-anchor="middle" fill="${c}" font-weight="900">x2</text>`;
    const kfmt = v => v >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : Math.round(v / 1000) + 'K', lab = w => w.k === 'credits' ? kfmt(M().wheelCr(w, rw)) : w.jackpot ? 'JACKPOT' : (w.k === 'key' || w.k === 'gem') && w.q > 1 ? 'x' + w.q : w.k === 'dust' || w.k === 'mineral' ? t('wh.pack').toUpperCase() : w.k === 'tile' ? t('wh.epic').toUpperCase() : w.k === 'cx2' ? '1 H' : '';
    let g = '', lines = '', ic = '';
    W.forEach((w, i) => {
      const c = segCol(w, i), [x0, y0] = P(i * seg - seg / 2, 90), [x1, y1] = P(i * seg + seg / 2, 90), d = `M0 0 L${x0} ${y0} A90 90 0 0 1 ${x1} ${y1}Z`;
      g += `<path class="wseg" data-i="${i}" d="${d}" fill="${w.jackpot ? 'url(#nwJ)' : c}" fill-opacity="${w.jackpot ? .3 : .12}"/><path d="${d}" fill="url(#nwG)"/>`;
      const [a0, b0] = P(i * seg - seg / 2, 90), [a1, b1] = P(i * seg - seg / 2, 30);
      lines += `<line x1="${a1}" y1="${b1}" x2="${a0}" y2="${b0}" stroke="${c}" stroke-width="1.6"/>`;
      const [x, y] = P(i * seg, 54), L = lab(w);
      ic += `<g transform="translate(${x} ${y}) rotate(${i * seg})"><circle r="15.5" fill="#0a0716" stroke="${c}" stroke-width="1.4"/>${icon(w, w.jackpot ? '#fff' : c)}${L ? `<text y="-21.5" font-size="${L.length > 4 ? 8.5 : 11}" text-anchor="middle" fill="#fff" font-weight="900" letter-spacing=".3">${L}</text>` : ''}</g>`;
    });
    let bulbs = '';
    for (let i = 0; i < 36; i++) { const [x, y] = P(i * 10, 100); bulbs += `<circle class="nb" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.9 : 1.3}" fill="${i % 3 === 0 ? '#fff' : NEON[i % NEON.length]}" style="animation-delay:${(i * .055).toFixed(3)}s"/>`; }
    return `<svg class="nwsvg" viewBox="-112 -112 224 224"><defs><filter id="nwF" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="nwF2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><linearGradient id="nwJ" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fd8"/><stop offset="1" stop-color="#35e0ff"/></linearGradient><radialGradient id="nwG"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".07"/></radialGradient></defs>
      <circle r="104" fill="none" stroke="#a78bff" stroke-width="6" opacity=".35" filter="url(#nwF2)"/><circle r="104" fill="#080a1a" stroke="url(#nwJ)" stroke-width="3" filter="url(#nwF)"/><g class="nbulbs" filter="url(#nwF)">${bulbs}</g>
      <g id="wRot" transform="rotate(${U.wheelRot || 0})">${g}<g filter="url(#nwF)">${lines}<circle r="90" fill="none" stroke="#ff4fd8" stroke-width="1.6"/></g>${ic}</g>
      <circle r="31" fill="#0a0716" stroke="url(#nwJ)" stroke-width="3" filter="url(#nwF)"/><circle r="24" fill="none" stroke="#a78bff" stroke-width="1" opacity=".6"/>${img(Art().keyImg(3, 64), 30)}</svg>`;
  };
  U.wheelHtml = function (s) {
    const tk = s.tickets || 0;
    return `<div class="nwheel"><div class="nwgrid"></div><h2 class="nwtitle">${t('wh.title').toUpperCase()}</h2>
      <div class="nwwrap" id="nwWrap">${U.wheelSvg(s)}<svg class="nwpin" id="nwPin" viewBox="0 0 50 64"><path d="M25 60 L6 20 A19 19 0 1 1 44 20 Z" fill="#071827" stroke="#35e0ff" stroke-width="3.5"/><circle cx="25" cy="20" r="7" fill="#35e0ff"/></svg></div>
      <div class="nwprize hidden" id="nwPrize"></div>
      <div class="nwcount">${U.ticket(48)}<b id="nwTk">x${tk}</b></div>
      <button class="nwspin" id="wSpin" ${tk ? '' : 'disabled'}>${U.ticket(54)}<span>${t('wh.spinb')}</span></button>
</div>`;
  };
  U.wheelBind = function (sc) {
    const b = $('wSpin');
    if (!b) return;
    b.onclick = async () => {
      if (U.spinning) return;
      U.spinning = true; b.disabled = true;
      const r = await HX.Online.call('spin');
      if (r.error || !r.spin) { U.spinning = false; U.fail(); b.disabled = !(S().tickets > 0); return; }
      const n = HX.WHEEL.length, seg = 360 / n, from = U.wheelRot || 0, jit = (Math.random() - .5) * seg * .6;
      const to = from + 360 * 6 + ((-r.spin.i * seg - from) % 360 + 360) % 360 + jit, dur = 5200, t0 = performance.now();
      const rot = $('wRot'), pin = $('nwPin'), wrap = $('nwWrap'), pz = $('nwPrize');
      if (pz) pz.classList.add('hidden');
      wrap.classList.add('spinning');
      wrap.querySelectorAll('.wseg').forEach(p => p.classList.remove('win'));
      if ($('nwTk')) $('nwTk').textContent = 'x' + (S().tickets || 0);
      let last = Math.floor(from / seg);
      const ease = x => 1 - Math.pow(1 - x, 4);
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), a = from + (to - from) * ease(k);
        if (!rot.isConnected) { U.spinning = false; U.wheelRot = to; return; }
        rot.setAttribute('transform', `rotate(${a.toFixed(2)})`);
        const cell = Math.floor((a + seg / 2) / seg);
        if (cell !== last) { last = cell; pin.classList.remove('tick'); void pin.offsetWidth; pin.classList.add('tick'); }
        if (k < 1) { requestAnimationFrame(step); return; }
        U.wheelRot = to % 360;
        rot.setAttribute('transform', `rotate(${U.wheelRot.toFixed(2)})`);
        U.spinning = false;
        wrap.classList.remove('spinning');
        const w = HX.WHEEL[r.spin.i], c = segCol(w, r.spin.i);
        const sp = wrap.querySelector(`.wseg[data-i="${r.spin.i}"]`); if (sp) sp.classList.add('win');
        HX.Sound.play(w.jackpot ? 'win' : 'reward');
        if (pz) { pz.style.setProperty('--c', c); pz.innerHTML = `<b>${U.spinText(r.spin)}</b>`; pz.classList.remove('hidden'); }
        U.wallet();
        b.disabled = !(S().tickets > 0);
      };
      requestAnimationFrame(step);
    };
  };
  U.spinText = x => x.k === 'credits' ? '+' + HX.fmt(x.q) + ' ' + t('credits') : x.k === 'key' ? t('key.' + x.r) + (x.q > 1 ? ' x' + x.q : '') : x.k === 'gem' ? t('gem.' + x.g) + (x.q > 1 ? ' x' + x.q : '') : x.k === 'dust' ? t('wh.dustgot') : x.k === 'mineral' ? '+' + x.q + ' ' + t('m.' + HX.MINERAL_KEYS[x.mi]) : x.k === 'tile' ? t('tile.' + x.t) + ' · ' + t('rar.' + x.r) : t('wh.cx2got', { n: HX.CX2_MIN });
  U.adminSheet = function (p) {
    $('sheet').innerHTML = `<div class="sh-head"><div><small>${t('adm.tab')}</small><h2 id="admName"></h2></div><button class="x" id="shClose">${I().close}</button></div>
      ${p.id === 'all' ? `<p class="muted">${t('adm.allp')}</p>` : p.stars === undefined ? '' : `<p class="muted">${I().star} ${p.stars}  ·  ${I().credit} ${HX.fmt(p.credits)}  ·  ${U.ttl(p.title)}</p>`}
      ${p.grants ? `<h4>${t('adm.roles')}</h4><div class="admroles">${[['exp', 'flask'], ['mod', 'chat']].map(([r, ic]) => `<button class="btn ghost sm admrole ${p.grants.includes(r) ? 'on' : ''}" data-role="${r}">${I()[ic]}<span>${t('adm.r.' + r)}</span><b>${t(p.grants.includes(r) ? 'adm.on' : 'adm.off')}</b></button>`).join('')}</div>` : ''}
      <h4>${t('adm.give')}</h4>
      <div class="admgrid">
        <label>${I().credit}<span>${t('credits')}</span><input type="number" min="0" id="gCr" value="0"></label>
        <label>${Art().voidImg(22)}<span>${t('void')}</span><input type="number" min="0" id="gVo" value="0"></label>
        ${HX.KEYS.map((_, i) => `<label>${Art().keyImg(i, 22)}<span>${t('key.' + i)}</span><input type="number" min="0" id="gK${i}" value="0"></label>`).join('')}
        <label>${Art().gemImg('credits', 22)}<span>${t('gem.credits')}</span><input type="number" min="0" id="gGc" value="0"></label>
        <label>${Art().gemImg('loot', 22)}<span>${t('gem.loot')}</span><input type="number" min="0" id="gGl" value="0"></label>
        <label>${U.ticket(30)}<span>${t('wh.ticket')}</span><input type="number" min="0" id="gTk" value="0"></label>
        <label>${I().trophy}<span>${t('adm.title')}</span><select id="gTi"><option value="">-</option>${HX.GRANT_TITLES.map(x => `<option value="${x}">${t('ttl.' + x)}</option>`).join('')}</select></label>
      </div>
      <h4>${t('adm.msg')}</h4><textarea class="rptext" id="gTx" maxlength="500" placeholder="${t('adm.msgph')}"></textarea>
      <div class="sh-actions"><button class="btn primary big" id="gGo">${t('adm.send')}</button></div>
      ${p.id !== 'all' ? `<button class="btn ghost danger big admdel" id="gDel">${t('adm.del')}</button>` : ''}`;
    $('admName').textContent = p.name;
    $('sheet').querySelectorAll('[data-role]').forEach(b => b.onclick = async () => {
      const r = b.dataset.role, on = !p.grants.includes(r);
      b.disabled = true;
      const x = await HX.Online.call('admin', { op: 'role', target: p.id, role: r, on });
      b.disabled = false;
      if (x.error) { U.fail(); return; }
      p.grants = (x.grants || []).filter(g => g === 'exp' || g === 'mod');
      b.classList.toggle('on', on); b.querySelector('b').textContent = t(on ? 'adm.on' : 'adm.off');
      HX.Sound.play('ui'); U.flash(t(on ? 'adm.r.' + r + '.on' : 'adm.r.' + r + '.off', { n: p.name }));
      if (p.id === 'mock' || (HX.Online.auth() && HX.Online.auth().user && HX.Online.auth().user.id === p.id)) { await HX.Online.call('load'); U.wallet(); }
    });
    if ($('gDel')) $('gDel').onclick = () => U.confirm(t('adm.delq', { n: p.name }), async () => { const x = await HX.Online.call('admin', { op: 'delete', target: p.id }); if (x.error) { U.fail(); return; } U.flash(t('adm.deleted', { n: p.name })); U.closeSheet(); if (U.sub === 'admin') U.adminPanel(); });
    $('shClose').onclick = U.closeSheet;
    $('gGo').onclick = async () => {
      const v = id => Math.max(0, Math.floor(+$(id).value || 0));
      const body = { op: 'give', target: p.id, credits: v('gCr'), void: v('gVo'), keys: HX.KEYS.map((_, i) => v('gK' + i)), gems: { credits: v('gGc'), loot: v('gGl') }, title: $('gTi').value || null, text: $('gTx').value.trim(), tickets: v('gTk') };
      if (!body.tickets && !body.credits && !body.void && !body.keys.some(Boolean) && !body.gems.credits && !body.gems.loot && !body.title && !body.text) { U.flash(t('adm.empty')); return; }
      if (p.id === 'all' && !(await new Promise(res => U.confirm(t('adm.giveallq', { n: p.n }), () => res(true), () => res(false))))) return;
      $('gGo').disabled = true;
      const x = await HX.Online.call('admin', body);
      if (x.error) { U.fail(); $('gGo').disabled = false; return; }
      HX.Sound.play('reward'); U.flash(p.id === 'all' ? t('adm.sent', { n: x.n }) : t('adm.done', { n: p.name })); U.closeSheet(); await HX.Online.call('load'); U.wallet(); if (U.sub === 'admin') U.adminPanel();
    };
    U.openSheet();
  };
  U.reportList = async function () {
    const el = $('rpList');
    let rows = [];
    try { rows = await HX.Online.reports(); } catch (e) { }
    if (!$('rpList')) return;
    if (rows.length) { const s = S(); s.seen.rp = Math.max(s.seen.rp || 0, ...rows.map(r => +r.id || 0)); HX.Online.rpLatest = Math.max(HX.Online.rpLatest || 0, s.seen.rp); M().save(s); U.wallet(); }
    el.innerHTML = rows.length ? rows.map((r, i) => `<div class="rpc ${r.kind}" data-id="${r.id}"><div class="rph"><span class="rpk">${t('rp.' + r.kind)}</span><b></b><small>${new Date(r.created_at).toLocaleString(HX.lang)}  ·  ${HX.Community.esc(r.version || '')}</small><button class="btn ghost sm" data-gift="${i}" title="${t('adm.give')}">${I().chest}</button><button class="x" data-del="${r.id}">${I().close}</button></div><p></p><small class="rpi"></small></div>`).join('') : `<p class="muted">${t('rp.none')}</p>`;
    el.querySelectorAll('.rpc').forEach((c, i) => { c.querySelector('.rph b').textContent = rows[i].name || '?'; c.querySelector('p').textContent = rows[i].text; c.querySelector('.rpi').textContent = rows[i].info || ''; });
    el.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => { const r = rows[+b.dataset.gift]; U.adminSheet({ id: r.user_id, name: r.name || '?' }); });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => U.confirm(t('rp.delq'), async () => { await HX.Online.delReport(isNaN(+b.dataset.del) ? b.dataset.del : +b.dataset.del); U.reportList(); }));
  };
  U.renameSheet = function () {
    const O = HX.Online;
    $('sheet').innerHTML = `<div class="sh-head"><div><h2>${t('on.rename')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      <p class="muted">${t('on.namerule')}</p><input class="namein" id="nameIn" maxlength="16" value=""><div class="sh-actions"><button class="btn primary big" id="nameOk">${t('on.save')}</button></div>`;
    $('nameIn').value = O.profile ? O.profile.name : '';
    $('shClose').onclick = U.closeSheet;
    $('nameOk').onclick = async () => { const n = $('nameIn').value.trim(); if (!/^[A-Za-z0-9 _-]{3,16}$/.test(n)) { U.flash(t('on.namerule')); return; } const r = await O.call('name', { name: n }); if (r.error) { U.flash(t(r.error === 'taken' ? 'on.nametaken' : 'on.namerule')); return; } U.closeSheet(); U.show('player'); };
    U.openSheet();
  };
  U.bigNews = function () {
    const d = document.createElement('div');
    d.className = 'confirm bignews';
    const f = [[Art().towerImg('vault', 3, null, 46), 'bn.vault'], [Art().towerImg('extractor', 3, null, 46), 'bn.ex'], [Art().towerImg('pulse', 3, null, 46), 'bn.tiers'], [Art().keyImg(3, 40), 'bn.ev'], [`<i class="bni">${I().trophy}</i>`, 'bn.global'], [`<i class="bni">${I().lab}</i>`, 'bn.list']];
    d.innerHTML = `<div class="card"><div class="bnh"><small>${t('version', { v: HX.VERSION })}</small><h2>${t('bn.title')}</h2><p>${t('bn.sub')}</p></div><div class="bng">${f.map(([ic, k]) => `<div class="bnf"><span class="bnic">${ic}</span><span><b>${t(k)}</b><small>${t(k + 'd', { n: HX.VAULT_MAX })}</small></span></div>`).join('')}</div><div class="row2"><button class="btn ghost" data-a="1">${t('openguide')}</button><button class="btn primary" data-a="0">${t('bn.go')}</button></div></div>`;
    document.body.appendChild(d);
    HX.Sound.play('notify');
    d.querySelectorAll('button').forEach(b => b.onclick = () => { d.remove(); HX.Sound.play('ui'); if (b.dataset.a === '1') U.openGuide('eco'); });
  };
  U.intro = function (tab) {
    const s = S();
    let key = null;
    if (['research', 'chests', 'mats'].includes(tab) && !s.seen['in_' + tab]) key = tab;
    else if (tab === 'sectors' && !s.seen.in_guide && M().rec(s, 'T-1').done) key = 'guide';
    if (tab === 'sectors' && !s.seen.upd_d && !document.querySelector('.confirm')) { s.seen.upd_d = true; M().save(s); if ((s.stats.runs || 0) >= 3) { U.bigNews(); return; } }
    if (!key || document.querySelector('.confirm')) return;
    s.seen['in_' + key] = true; M().save(s);
    const d = document.createElement('div');
    d.className = 'confirm intro';
    d.innerHTML = `<div class="card"><div class="in-ic">${key === 'research' ? I().lab : key === 'chests' ? I().chest : key === 'mats' ? I().bag : I().help}</div><h3>${t('intro.' + key)}</h3><ul>${[1, 2, 3].map(i => `<li>${t(`intro.${key}${i}`)}</li>`).join('')}</ul><div class="row2">${key === 'guide' ? `<button class="btn ghost" data-a="0">${t('later')}</button><button class="btn primary" data-a="1">${t('openguide')}</button>` : `<span></span><button class="btn primary" data-a="0">${t('gotit')}</button>`}</div></div>`;
    document.body.appendChild(d);
    d.querySelectorAll('button').forEach(b => b.onclick = () => { d.remove(); HX.Sound.play('ui'); if (b.dataset.a === '1') { U.sub = 'guide'; U.show('player'); } });
  };
  U.notes = function () {
    const s = S();
    const daily = M().daily(s).list.filter(c => c.done && !c.claimed).length + M().quick(s).list.filter(c => c.done && !c.claimed).length;
    const cUp = HX.ATTACK_KINDS.filter(k => { const L = s.coreLvl[k] || 0, c = HX.CORES.cost(L); return L < HX.CORES.max && (s.cores[k] || 0) >= c.cores && s.credits >= c.credits; }).length;
    const labN = HX.LAB_TREE.filter(n => !n.root && M().nodeState(s, 'lab', n).includes('open') && !M().missing(s, 'lab', n).length).length;
    const starN = HX.STAR_TREE.filter(n => !n.root && M().nodeState(s, 'star', n) === 'open' && M().freeStars(s) >= n.cost).length;
    return { daily, research: cUp + labN + starN, fresh: s.news !== HX.NEWS[0].v };
  };
  U.rpNew = () => HX.Online.isAdmin() && (HX.Online.rpLatest || 0) > (S().seen.rp || 0);
  const giftTxt = g => [g.tickets ? g.tickets + ' x ' + t('wh.ticket') : '', g.credits ? HX.fmt(g.credits) + ' ' + t('credits') : '', g.void ? g.void + ' ' + t('void') : '', ...(g.keys || []).map((q, i) => q ? q + ' x ' + t('key.' + i) : ''), g.gems && g.gems.credits ? g.gems.credits + ' x ' + t('gem.credits') : '', g.gems && g.gems.loot ? g.gems.loot + ' x ' + t('gem.loot') : '', g.title ? t('pl.gives', { x: t('ttl.' + g.title) }) : ''].filter(Boolean).join(', ');
  U.notesSheet = function () {
    const s = S(), N = U.notes(), inbox = HX.Online.inbox.slice(), unread = inbox.some(m => !m.read);
    const fresh = inbox.filter(m => !m.read), old = inbox.filter(m => m.read);
    const evc = m => { const x = m.meta, rk = x.r <= 3 ? 'r' + x.r : 'rx', hell = x.m === 'h', head = x.k === 'global' ? t(hell ? 'ev.ghell' : 'ev.global') : t('ev.' + x.k) + (x.lvl ? '  ·  ' + x.lvl : ''); return `<div class="msg evrw ${rk} ${hell ? 'hell' : ''} ${m.read ? '' : 'new'}" data-mid="${m.id}"><div class="evmed"><svg viewBox="0 0 60 60"><path d="M30 4 L52 16 L52 44 L30 56 L8 44 L8 16Z" class="m1"/><path d="M30 11 L46 20 L46 40 L30 49 L14 40 L14 20Z" class="m2"/></svg><b>#${x.r}</b></div><div class="evbd"><div class="evtop"><small>${head}</small><span class="evmode">${hell ? I().flame : I().wave}${t('mode.' + (x.m || 'f'))}</span></div><h5>${t('ev.place', { r: x.r })}</h5><div class="evkeys">${(x.keys || []).map(([i, q]) => `<span title="${t('key.' + i)}">${Art().keyImg(i, 30)}${q > 1 ? `<em>x${q}</em>` : ''}</span>`).join('')}</div></div><small class="evdate">${new Date(m.created_at || m.at).toLocaleString(HX.lang, { dateStyle: 'short', timeStyle: 'short' })}</small></div>`; };
    const kindOf = x => x.t === 'refund' ? [I().lab, t('rf.title')] : x.t === 'save' ? [I().check, t('rs.title')] : x.t === 'ment' || x.t === 'mute' ? [I().chat, t('tab.community')] : [I().duel, t('du.title')];
    const mh = m => m.meta && m.meta.t === 'evrw' ? evc(m) : `<div class="msg ${m.read ? '' : 'new'}" data-mid="${m.id}"><div class="mh">${m.meta ? `<i class="mdu">${kindOf(m.meta)[0]}</i><b>${kindOf(m.meta)[1]}</b>` : `${HX.appIcon}<b>${t('msg.from')}</b>`}<small>${new Date(m.created_at || m.at).toLocaleString(HX.lang)}</small></div>${m.text || m.meta ? '<p></p>' : ''}${m.gift ? `<div class="mg">${I().chest}<span>${giftTxt(m.gift)}</span></div>` : ''}${m.meta && m.meta.d ? `<button class="btn ghost sm mgo">${I().duel} ${t('du.open')}</button>` : ''}</div>`;
    $('sheet').innerHTML = `<div class="sh-head"><div><h2>${t('notes')}</h2></div><button class="x" id="shClose">${I().close}</button></div>
      ${fresh.length ? `<h4>${t('msg.title')}</h4><div class="inbox">${fresh.map(mh).join('')}</div>` : ''}
      ${old.length ? `<details class="oldnews oldmsg"><summary>${t('msg.old', { n: old.length })}</summary><div class="inbox">${old.map(mh).join('')}</div></details>` : ''}
      <h4>${t('whatsnew')}</h4>${(nv => nv(HX.NEWS[0], N.fresh) + `<details class="oldnews"><summary>${t('oldver', { n: HX.NEWS.length - 1 })}</summary>${HX.NEWS.slice(1).map(n => nv(n, false)).join('')}</details>`)((n, fresh) => `<div class="news ${fresh ? 'new' : ''}"><b>${t('version', { v: n.v })}</b><ul>${n.items.map(k => `<li>${t(k)}</li>`).join('')}</ul></div>`)}`;
    $('shClose').onclick = U.closeSheet;
    $('sheet').querySelectorAll('.msg').forEach(el => { const m = inbox.find(x => String(x.id) === el.dataset.mid); if (!m) return; const p = el.querySelector('.mh ~ p'); if (p) p.textContent = HX.Community.msgText(m); const go = el.querySelector('.mgo'); if (go) go.onclick = () => { U.closeSheet(); HX.Community.open('duels'); }; });
    inbox.forEach(m => { m.read = true; });
    if (unread) HX.Online.call('read').then(() => U.wallet());
    s.news = HX.NEWS[0].v; M().save(s);
    U.openSheet();
    U.wallet();
  };

  const MATCH = { pulse: [['drone', 'dart', 'glider'], ['bulwark', 'brute']], burst: [['splitter', 'drone', 'bulwark', 'mender'], ['glider', 'dart']], stasis: [['dart', 'brute', 'bulwark'], ['mender']], needle: [['brute', 'bulwark', 'mender'], ['dart', 'splitter']], clamp: [['brute', 'bulwark', 'mender'], ['drone', 'dart']] };
  U.MATCH = MATCH;
  U.guideHtml = () => HX.Guide2 ? HX.Guide2.html(U.guideBase()) : U.guideBase();
  U.guideBase = function () {
    const ei = (k, sz = 34) => `<span class="gi" title="${HX.BOSSES[k] ? t('b.' + k) : t('e.' + k)}">${Art().enemyImg(k, sz)}</span>`;
    const tile = kind => {
      const col = HX.MINERALS[0].color;
      if (kind === 'free') return `<svg viewBox="0 0 60 60" class="gtile"><rect x="3" y="3" width="54" height="54" rx="8" fill="#121a30" stroke="#1c2848" stroke-width="2"/><circle cx="30" cy="30" r="2" fill="#26345c"/></svg>`;
      if (kind === 'road') return `<svg viewBox="0 0 60 60" class="gtile"><rect x="0" y="3" width="60" height="54" fill="#05080f" stroke="#1a2440" stroke-width="3"/><path d="M24 22 L32 30 L24 38" fill="none" stroke="#2b3a68" stroke-width="3" stroke-linecap="round"/></svg>`;
      if (kind === 'dep') return `<svg viewBox="0 0 60 60" class="gtile"><rect x="3" y="3" width="54" height="54" rx="8" fill="#141a2e" stroke="${col}88" stroke-width="2"/>${[[20, 38, 1], [38, 34, .8], [29, 22, .7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 L6 -3 L4 7 L-4 7 L-6 -3Z" fill="${col}cc" stroke="#fff6" stroke-width="1"/>`).join('')}</svg>`;
      return `<svg viewBox="0 0 60 60" class="gtile"><path d="M30 8 L49 19 L49 41 L30 52 L11 41 L11 19Z" fill="#06202a" stroke="#35e0ff" stroke-width="3"/><path d="M30 20 L39 25 L39 35 L30 40 L21 35 L21 25Z" fill="#35e0ff"/></svg>`;
    };
    const chev = `<i class="gchev">${I().back}</i>`;
    const towers = HX.ATTACK_KINDS.concat(U.expOn() ? ['clamp'] : []).map(k => `<div class="gcard"><div class="gt">${Art().towerImg(k, 3, null, 52)}<div><b style="color:${HX.TOWERS[k].color}">${t('t.' + k)}</b><small>${t('td.' + k)}</small><small class="air ${HX.TOWERS[k].air ? 'ok' : 'no'}">${HX.TOWERS[k].air ? I().check : I().close} ${t('g.air')}</small></div></div>
      <div class="gm"><small>${t('g.good')}</small><div>${MATCH[k][0].map(e => ei(e)).join('')}</div></div><div class="gm bad"><small>${t('g.weak')}</small><div>${MATCH[k][1].map(e => ei(e)).join('')}</div></div></div>`).join('');
    const eco = ['vault', 'miner', 'extractor'].map(k => `<div class="gcard row"><div class="gt">${Art().towerImg(k, 1, null, 48)}<div><b style="color:${HX.TOWERS[k].color}">${t('t.' + k)}</b><small>${t('td.' + k)}</small></div></div><div class="gflow">${k === 'vault' ? `${I().wave}${chev}${I().coin}` : k === 'miner' ? `${tile('dep')}${chev}${Art().mineralImg(0, 34)}` : `${tile('dep')}${chev}${I().credit}`}</div></div>`).join('');
    const enemies = HX.ENEMY_KINDS.map(k => `<div class="gen">${ei(k, 40)}<span><b style="color:${HX.ENEMIES[k].color}">${t('e.' + k)}</b><small>${t('ed.' + k)}</small></span></div>`).join('');
    const mods = HX.modKeys(U.expOn()).map(k => `<div class="gmod"><b>${t('mod.' + k)}</b><small>${t('modd.' + k)}</small><em>${I().credit}+${Math.round(HX.MODS[k].credits * 100)}%  ${I().bag}+${Math.round(HX.MODS[k].loot * 100)}%</em></div>`).join('');
    return `<div class="guide">
      <section id="g-towers"><h3 class="ttl">${t('g.towers')}</h3><div class="ggrid">${towers}</div></section>
      <section id="g-eco"><h3 class="ttl">${t('g.eco')}</h3><div class="ggrid">${eco}</div><p class="muted gnote">${t('g.eco2', { n: HX.VAULT_MAX })}</p></section>
      <section><h3 class="ttl">${t('g.map')}</h3><div class="gtiles">${[['free', 'g.free'], ['road', 'g.road'], ['dep', 'g.dep'], ['core', 'g.core']].map(([k, l]) => `<div>${tile(k)}<b>${t(l)}</b><small>${t(l + 'd')}</small></div>`).join('')}</div></section>
      <section><h3 class="ttl">${t('g.enemies')}</h3><div class="gens">${enemies}</div></section>
      <section><h3 class="ttl">${t('g.loot')}</h3><div class="gflows">
        <div class="gflow">${ei('drone')}${chev}${Art().dustImg('drone', 0, 34)}${Art().ingotImg(0, 34)}${Art().mineralImg(0, 34)}<small>${t('g.l1')}</small></div>
        <div class="gflow">${ei('monolith')}${chev}${Art().relicImg('monolith', 34)}<small>${t('g.l2')}</small></div>
        <div class="gflow"><span class="gi en">${Art().enemyImg('dart', 34)}</span>${chev}${Art().keyImg(1, 34)}${chev}${Art().chestImg(1, 44)}${chev}${Art().gemImg('loot', 34)}<small>${t('g.l3')}</small></div>
        <div class="gflow">${Art().dustImg('drone', 0, 34)}<b>x20</b>${chev}${Art().dustImg('drone', 1, 34)}<small>${t('g.l4')}</small></div></div></section>
      <section id="g-lab"><h3 class="ttl">${t('g.lab')}</h3><div class="gflows">${[1, 2, 3, 4].map(i => `<div class="gflow">${[HX.EFFI.xp, Art().towerImg('pulse', 1, null, 34), Art().voidImg(34), I().lab][i - 1]}<small>${t('g.lb' + i)}</small></div>`).join('')}<div class="gflow">${Art().coreImg('needle', 34)}<small>${t('g.lb5')}</small></div><div class="gflow">${Art().towerImg('pulse', 3, null, 34)}<b>8</b><small>${t('g.lb6')}</small></div><div class="gflow">${I().lab}<small>${t('g.lb7')}</small></div></div></section>
      <section><h3 class="ttl">${t('tiles')}</h3><div class="gflows"><div class="gflow">${HX.TILE_KINDS.map(k => HX.tileIcon(k, 1, 34)).join('')}<small>${t('g.t1')} ${t('g.t4')}</small></div><div class="gflow">${[0, 1, 2, 3].map(r => HX.tileIcon('dmg', r, 34)).join('')}<small>${t('g.t2')}</small></div><div class="gflow">${HX.tileIcon('gold', 3, 34)}${Art().voidImg(34)}<small>${t('g.t3')}</small></div></div></section>
      <section id="g-chests"><h3 class="ttl">${t('tab.chests')}</h3><div class="gflows">${[[Art().keyImg(0, 34), 'g.r1'], [Art().chestImg(2, 44), 'g.r2'], [Art().chestImg(3, 44), 'g.r5'], [Art().gemImg('credits', 34), 'g.r3'], [I().trophy, 'g.r4'], [U.ticket(46, false), 'g.r6'], [Art().keyImg(2, 34), 'g.r7']].map(([ic, k]) => `<div class="gflow">${ic}<small>${t(k)}</small></div>`).join('')}</div></section>
      <section id="g-events"><h3 class="ttl">${t('tab.events')}</h3><div class="gflows"><div class="gflow"><span class="mchip h">${I().flame} ${t('mode.h')}</span><small>${t('g.e1', { c: HX.RANKED.coins, w: HX.RANKED.maxW })}</small></div><div class="gflow"><span class="mchip f">${I().star} ${t('mode.f')}</span><small>${t('g.e2', { w: HX.RANKED.fullMaxW })}</small></div><div class="gflow">${I().check}<small>${t('g.e3')}</small></div><div class="gflow">${I().credit}${I().bag}<small>${t('g.e4', { n: HX.EV_FIRST })}</small></div><div class="gflow">${I().trophy}${Art().keyImg(3, 34)}<small>${t('g.e5')}</small></div></div></section>
      <section id="g-global"><h3 class="ttl">${t('ev.global')}</h3><div class="gflows"><div class="gflow"><b>#1</b>${chev}<b>100</b><small>${t('g.g1')}</small></div><div class="gflow">${I().trophy}<small>${t('g.g2')}</small></div><div class="gflow">${U.keysHtml(HX.EV_PRIZE.global[0], 30)}<small>${t('g.g3')}</small></div></div></section>
      ${HX.Coop ? HX.Coop.guideHtml() : ''}
      <section><h3 class="ttl">${t('g.mods')}</h3><p class="muted">${t('g.threat')}</p><div class="gmods">${mods}</div></section>
      <section><h3 class="ttl">${t('g.prog')}</h3><div class="gflows">
        <div class="gflow">${I().star}${chev}<b>${t('startree')}</b><small>${t('g.p1')}</small></div>
        <div class="gflow">${I().credit}${Art().dustImg('bulwark', 0, 34)}${Art().relicImg('aegis', 34)}${chev}<b>${t('labtree')}</b><small>${t('g.p2')}</small></div>
        <div class="gflow">${Art().towerImg('needle', 1, null, 34)}${chev}${I().lock}<small>${t('g.p3')}</small></div>
        <div class="gflow">${HX.EFFI.xp}${Art().towerImg('pulse', 2, null, 34)}<b>Lv 5</b><small>${t('g.p4')}</small></div></div></section>
    </div>`;
  };

  HX.UI = U;
})();
