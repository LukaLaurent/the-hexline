var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const S = {};
  S.run = function (done) {
    const el = document.getElementById('splash');
    const bar = el.querySelector('.sp-bar i'), lab = el.querySelector('.sp-lab');
    lab.textContent = HX.t('loading');
    el.querySelector('.sp-nova span').textContent = HX.t('powered');
    const A = HX.Art, jobs = [];
    for (const k of HX.TOWER_KINDS) for (let tr = 1; tr <= 3; tr++) jobs.push(() => A.towerImg(k, tr, null, 48));
    for (const k of HX.ENEMY_KINDS.concat(HX.BOSS_KINDS)) jobs.push(() => A.enemyImg(k, 40));
    for (const k of HX.ENEMY_KINDS) for (let r = 0; r < 3; r++) jobs.push(() => A.dustImg(k, r, 36));
    for (let i = 0; i < 3; i++) jobs.push(() => A.ingotImg(i, 36));
    for (let i = 0; i < 5; i++) jobs.push(() => A.mineralImg(i, 36));
    const t0 = performance.now(), total = jobs.length + 1;
    let n = 0, fonts = false;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fonts = true; });
    const step = () => {
      const until = performance.now() + 12;
      while (jobs.length && performance.now() < until) { try { jobs.shift()(); } catch (e) { } n++; }
      const p = (n + (fonts ? 1 : 0)) / total, tp = Math.min(1, (performance.now() - t0) / 1400);
      bar.style.width = Math.round(Math.min(p, tp) * 100) + '%';
      if (jobs.length || !fonts || tp < 1) { setTimeout(step, 16); return; }
      el.classList.add('ready');
      done();
    };
    setTimeout(step, 16);
  };
  S.close = function () {
    const el = document.getElementById('splash');
    if (!el) return;
    el.classList.add('out');
    setTimeout(() => el.remove(), 420);
  };
  HX.Splash = S;
})();
