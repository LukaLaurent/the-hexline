var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const O = { active: false, step: -1 };
  const t = (k, v) => HX.t(k, v), P = () => HX.Play, V = () => HX.View, E = () => HX.Engine;
  const $ = id => document.getElementById(id);
  const TILE = [3, 2];
  const pc = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

  const STEPS = [
    { card: true, text: 'ob.hi', btn: 'ob.go' },
    { text: 'ob.tile', hole: () => tileRect(TILE), wait: 'pop' },
    { text: () => pc() ? 'ob.pickpc' : 'ob.pick', hole: () => elRect('#pop button[data-k="pulse"]'), wait: 'build' },
    { text: 'ob.start', hole: () => elRect('#bNext'), wait: 'wave' },
    { text: 'ob.wait', passive: true, until: () => { const G = P().G, tw = G && Object.values(G.towers)[0]; return tw && G.w >= 2 && G.coins >= E().upgradeCost(G, tw, null); } },
    { text: 'ob.tower', hole: () => { const tw = Object.values(P().G.towers)[0]; return tileRect([tw.c, tw.r]); }, wait: 'panel' },
    { text: 'ob.up', hole: () => elRect('#tpanel .up'), wait: 'upgrade' },
    { text: 'ob.speed', hole: () => elRect('#bSpeed'), wait: 'speed' },
    { text: 'ob.abil', hole: () => elRect('.ab.barrage'), wait: 'arm' },
    { text: 'ob.cast', passive: true, wait: 'cast' },
    { card: true, text: 'ob.halt', btn: 'ob.next' },
    { card: true, text: 'ob.done', btn: 'continue' }
  ];

  function tileRect([c, r]) {
    const a = V().toScreen(c, r), b = V().toScreen(c + 1, r + 1);
    return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(b[0] - a[0]), h: Math.abs(b[1] - a[1]) };
  }
  function elRect(sel) {
    const el = document.querySelector(sel);
    if (!el || !el.offsetParent) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  O.mount = function () {
    const d = document.createElement('div');
    d.id = 'ob';
    d.className = 'ob hidden';
    d.innerHTML = `<div class="ob-b" data-s="t"></div><div class="ob-b" data-s="b"></div><div class="ob-b" data-s="l"></div><div class="ob-b" data-s="r"></div><div class="ob-ring"></div>
      <div class="ob-bub"><div class="ob-av">${HX.appIcon}</div><div class="ob-tx"><p></p><div class="ob-act"><button class="ob-skip"></button><button class="btn primary ob-ok"></button></div></div></div>`;
    $('game').appendChild(d);
    d.querySelector('.ob-skip').onclick = () => O.end();
    d.querySelector('.ob-ok').onclick = () => O.next();
  };

  O.start = function () {
    if (!$('ob')) O.mount();
    O.active = true;
    O.step = -1;
    O.next();
  };
  O.end = function () {
    O.active = false;
    $('ob').classList.add('hidden');
    HX.save.seen.onboard = true;
    HX.Meta.save(HX.save);
    if (P().G) { P().paused = false; P().last = performance.now(); }
  };
  O.next = function () {
    O.step++;
    const st = STEPS[O.step];
    if (!st) { O.end(); return; }
    const G = P().G;
    if (G) { P().paused = !st.passive; P().last = performance.now(); }
    if (st.wait === 'speed' && P().G) P().closeAll();
    if (st.wait === 'cast') $('hint').classList.add('hidden');
    O.render();
  };
  O.on = function (type) {
    if (!O.active) return;
    const st = STEPS[O.step];
    if (st && st.wait === type) setTimeout(O.next, type === 'pop' ? 60 : 0);
  };
  O.allowTap = function (c, r) {
    if (!O.active) return true;
    if (O.step === 1) return c === TILE[0] && r === TILE[1];
    if (O.step === 5) { const tw = Object.values(P().G.towers)[0]; return tw && tw.c === c && tw.r === r; }
    return !!STEPS[O.step].passive;
  };
  O.tick = function () {
    if (!O.active) return;
    const st = STEPS[O.step];
    if (!st) return;
    if (st.passive && st.until && st.until()) { O.next(); return; }
    O.render();
  };

  O.render = function () {
    const st = STEPS[O.step], root = $('ob');
    if (!st) return;
    root.classList.remove('hidden');
    root.classList.toggle('passive', !!st.passive);
    root.classList.toggle('card', !!st.card);
    const W = window.innerWidth, H = window.innerHeight;
    let h = st.hole ? st.hole() : null;
    if (st.hole && !h) { root.querySelectorAll('.ob-b,.ob-ring').forEach(e => e.style.display = 'none'); return; }
    const pad = 6;
    if (h) h = { x: h.x - pad, y: h.y - pad, w: h.w + pad * 2, h: h.h + pad * 2 };
    const set = (el, x, y, w, hh) => Object.assign(el.style, { display: 'block', left: x + 'px', top: y + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, hh) + 'px' });
    const [bt, bb, bl, br] = ['t', 'b', 'l', 'r'].map(k => root.querySelector(`[data-s="${k}"]`));
    const ring = root.querySelector('.ob-ring');
    if (st.passive) { [bt, bb, bl, br, ring].forEach(e => e.style.display = 'none'); }
    else if (h) {
      set(bt, 0, 0, W, h.y); set(bb, 0, h.y + h.h, W, H - h.y - h.h); set(bl, 0, h.y, h.x, h.h); set(br, h.x + h.w, h.y, W - h.x - h.w, h.h);
      set(ring, h.x, h.y, h.w, h.h);
    } else { set(bt, 0, 0, W, H); [bb, bl, br].forEach(e => e.style.display = 'none'); ring.style.display = 'none'; }
    const bub = root.querySelector('.ob-bub');
    const txt = typeof st.text === 'function' ? st.text() : st.text;
    bub.querySelector('p').textContent = t(txt);
    const ok = bub.querySelector('.ob-ok');
    ok.style.display = st.btn ? '' : 'none';
    if (st.btn) ok.textContent = t(st.btn);
    const skip = bub.querySelector('.ob-skip');
    skip.textContent = t('ob.skip');
    skip.style.display = O.step >= STEPS.length - 1 ? 'none' : '';
    const bw = Math.min(360, W - 24), bh = bub.offsetHeight || 120;
    let x, y;
    if (!h || st.passive) { x = (W - bw) / 2; y = st.passive ? 70 : (H - bh) / 2; }
    else {
      x = Math.max(12, Math.min(W - bw - 12, h.x + h.w / 2 - bw / 2));
      y = h.y + h.h + 16;
      if (y + bh > H - 12) y = h.y - bh - 16;
      if (y < 12) { y = Math.max(12, Math.min(H - bh - 12, h.y + h.h / 2 - bh / 2)); x = h.x + h.w + 16 + bw < W ? h.x + h.w + 16 : Math.max(12, h.x - bw - 16); }
    }
    Object.assign(bub.style, { left: x + 'px', top: y + 'px', width: bw + 'px' });
  };

  HX.Onboard = O;
})();
