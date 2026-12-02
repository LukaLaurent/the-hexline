const L = require('./lib');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '../../../../data/steam');
const BUILD = path.join(ROOT, 'build/trailer');
const SHOTS = path.join(ROOT, 'store/screenshots');
const FPS = 30;
const only = (process.argv.find(x => x.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);

const CARDS = [
  { id: 'c0-title', q: { mode: 'card' } },
  { id: 'c5-sectors', q: { mode: 'card', img: 'menu-sectors.png', cap: 'Five sectors. Thirty levels. Endless after that.' } },
  { id: 'c6-research', q: { mode: 'card', img: 'menu-research.png', cap: 'A star tree and a Lab with hundreds of upgrades' } },
  { id: 'c9-end', q: { mode: 'card', logo: '1', cap: 'Hold the line.' } }
];

const SEGS = [
  { id: 's1-build', sec: 7, cap: 'Build a defence that holds', idx: 13, seed: 5, wave: 14, spread: .4, enemies: 14, endless: true, rich: 4, stars: 40, lab: 4, speed: 1 },
  { id: 's2-branches', sec: 7, cap: 'Four towers. Eight branches.', idx: 16, seed: 6, wave: 28, spread: .45, enemies: 20, endless: true, rich: 10, stars: 80, lab: 8, speed: 1 },
  { id: 's3-boss', sec: 8, cap: 'A boss every ten waves', idx: 9, seed: 4, wave: 30, boss: true, spread: .3, enemies: 14, endless: true, rich: 12, stars: 80, lab: 8, speed: 1 },
  { id: 's4-endless', sec: 8, cap: 'Daily events, leaderboards and duels', idx: 28, seed: 2, wave: 34, spread: .55, enemies: 30, endless: true, rich: 60, stars: 90, lab: 12, inf: 2, speed: 2 }
];

const VT = `
(function () {
  if (window.__vt) return;
  let now = performance.now();
  const q = [];
  let id = 1;
  performance.now = () => now;
  window.requestAnimationFrame = cb => { q.push([id, cb]); return id++; };
  window.cancelAnimationFrame = i => { const k = q.findIndex(x => x[0] === i); if (k >= 0) q.splice(k, 1); };
  let n = 0;
  window.__vt = {
    step(ms, botEvery) {
      now += ms; n++;
      if (botEvery && n % botEvery === 0 && HX.Play.G && !HX.Play.G.over) HX.Bot.step(HX.Play.G, { vault: true });
      const cur = q.splice(0);
      for (const [, cb] of cur) cb(now);
    }
  };
  const cap = document.createElement('div');
  cap.id = 'tcap';
  cap.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:230px;pointer-events:none;z-index:9999;opacity:0;background:linear-gradient(180deg,#070b1600,#070b16dd 55%,#070b16f2)";
  cap.innerHTML = "<div style=\\"position:absolute;left:0;right:0;bottom:70px;text-align:center;font-family:'Exo 2',sans-serif;font-weight:800;font-size:54px;letter-spacing:3.2px;color:#eafcff;text-shadow:0 0 10px #35e0ffcc,0 0 28px #a78bff88\\"></div>";
  document.body.appendChild(cap);
})();
`;

module.exports = async a => {
  fs.mkdirSync(BUILD, { recursive: true });
  for (const c of CARDS) {
    if (only.length && !only.includes(c.id)) continue;
    const q = Object.assign({}, c.q);
    if (q.img) q.img = 'file:///' + path.join(SHOTS, q.img).replace(/\\/g, '/');
    await a.win.loadFile(path.join(__dirname, '../art/key.html'), { query: q });
    await a.until("document.title === 'ready'", 20000);
    await a.shot(path.join(BUILD, c.id + '.png'));
    a.log('card', c.id);
  }
  const segs = SEGS.filter(s => !only.length || only.includes(s.id));
  if (!segs.length) return;
  await L.login(a);
  await a.eval("if(HX.Onboard&&HX.Onboard.active)HX.Onboard.end()");
  await a.eval("HX.save.opt.pops = true; HX.save.opt.hp = true;");
  await a.eval(VT);
  for (const s of segs) {
    const dir = path.join(BUILD, s.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await a.eval(`__cap.stage(${s.idx},${JSON.stringify({ seed: s.seed, endless: s.endless, stars: s.stars, lab: s.lab, inf: s.inf })})`);
    const r = await a.eval(`__cap.ff(${JSON.stringify({ wave: s.wave, boss: s.boss, spread: s.spread, enemies: s.enemies, rich: s.rich, lives: 20 })})`);
    await a.eval(`HX.Play.speed = ${s.speed}; document.querySelector('#tcap div').textContent = ${JSON.stringify(s.cap)}; document.getElementById('tcap').style.opacity = 0;`);
    for (let i = 0; i < 20; i++) await a.eval('__vt.step(1000/30, 15)');
    const n = s.sec * FPS, t0 = Date.now();
    for (let i = 0; i < n; i++) {
      const t = i / FPS, op = Math.max(0, Math.min(1, (t - .4) / .4, (s.sec - .3 - t) / .4));
      await a.eval(`__vt.step(1000/30, 15); document.getElementById('tcap').style.opacity = ${op.toFixed(3)};`);
      a.win.webContents.invalidate();
      await a.sleep(12);
      const img = await a.win.webContents.capturePage();
      fs.writeFileSync(path.join(dir, String(i).padStart(4, '0') + '.jpg'), img.toJPEG(93));
    }
    a.log('seg', s.id, JSON.stringify(r), ((Date.now() - t0) / n).toFixed(0) + ' ms/frame');
  }
};
