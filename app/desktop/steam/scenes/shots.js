const L = require('./lib');
const path = require('path');

const OUT = path.resolve(__dirname, '../../../../data/steam/store/screenshots');
const only = (process.argv.find(x => x.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);

const BATTLES = [
  { file: '01-boss-wave', idx: 9, seed: 4, wave: 30, boss: true, spread: .35, enemies: 18, endless: true, rich: 25, stars: 90, lab: 9 },
  { file: '02-full-defence', idx: 28, seed: 2, wave: 34, spread: .55, enemies: 30, endless: true, rich: 60, stars: 90, lab: 12, inf: 2 },
  { file: '03-splitters', idx: 13, seed: 5, wave: 24, spread: .5, enemies: 30, endless: true, rich: 8, stars: 70, lab: 7 },
  { file: '04-gliders', idx: 22, seed: 8, wave: 26, spread: .5, enemies: 22, endless: true, rich: 10, stars: 80, lab: 8 },
  { file: '05-tower-panel', idx: 16, seed: 6, wave: 28, spread: .45, enemies: 20, endless: true, rich: 10, stars: 80, lab: 8, panel: true }
];

module.exports = async a => {
  await L.login(a);
  await a.sleep(1000);
  await a.eval("if(HX.Onboard&&HX.Onboard.active)HX.Onboard.end()");
  await a.eval("HX.save.opt.pops = true; HX.save.opt.hp = true;");
  for (const b of BATTLES) {
    if (only.length && !only.includes(b.file)) continue;
    await a.eval(`__cap.stage(${b.idx},${JSON.stringify({ seed: b.seed, endless: b.endless, stars: b.stars, lab: b.lab, inf: b.inf })})`);
    const r = await a.eval(`__cap.ff(${JSON.stringify({ wave: b.wave, boss: b.boss, spread: b.spread, enemies: b.enemies, rich: b.rich, lives: 20 })})`);
    await a.eval('__cap.bot(true)');
    await a.sleep(1800);
    if (b.panel) {
      await a.eval(`(()=>{const ts=Object.values(HX.Play.G.towers).filter(t=>t.br);const t=ts[Math.floor(ts.length/2)]||Object.values(HX.Play.G.towers)[0];HX.Play.selTower=t;HX.Play.panel(true);})()`);
      await a.sleep(500);
    }
    if (b.clean) await a.eval(`(()=>{const g=document.getElementById('game');g.querySelectorAll('*').forEach(e=>{if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';});})()`);
    a.log(b.file, JSON.stringify(r), JSON.stringify(await a.eval('__cap.info()')));
    await a.shot(path.join(OUT, b.file + '.png'));
    await a.eval(`__cap.bot(false); HX.Play.closeAll && HX.Play.closeAll(); document.querySelectorAll('#game *').forEach(e=>e.style.visibility='')`);
  }
};
