const path = require('path');
const fs = require('fs');
const OUT = path.resolve(__dirname, '../../../../data/steam/store/art');
const SPECS = {
  'header-capsule': [920, 430, 'wide'],
  'small-capsule': [462, 174, 'small'],
  'main-capsule': [1232, 706, 'wide'],
  'vertical-capsule': [748, 896, 'vertical'],
  'library-capsule': [600, 900, 'vertical'],
  'library-header': [920, 430, 'wide'],
  'page-background': [1438, 810, 'background'],
  'app-icon-184': [184, 184, 'icon'],
  'library-hero': [1920, 620, 'hero'],
  'library-logo': [1280, 720, 'logo']
};
const only = (process.argv.find(x => x.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
module.exports = async a => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, [w, h, mode]] of Object.entries(SPECS)) {
    if (only.length && !only.includes(name)) continue;
    await a.size(w, h);
    await a.win.loadFile(path.join(__dirname, '../art/key.html'), { query: { mode, shot: '02-full-defence' } });
    await a.until("document.title === 'ready'", 20000);
    const ext = name === 'app-icon-184' ? '.jpg' : '.png';
    if (mode === 'logo') {
      for (const bg of ['#000000', '#ffffff']) {
        await a.win.loadFile(path.join(__dirname, '../art/key.html'), { query: { mode, bg } });
        await a.until("document.title === 'ready'", 20000);
        await a.shot(path.join(OUT, '..', '..', 'build', name + (bg === '#000000' ? '-black' : '-white') + '.png'));
      }
      a.log(name, 'pair');
      continue;
    }
    const s = await a.shot(path.join(OUT, name + ext));
    a.log(name, JSON.stringify(s));
  }
};
