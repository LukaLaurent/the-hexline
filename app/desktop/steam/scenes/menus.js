const L = require('./lib');
const path = require('path');
const OUT = path.resolve(__dirname, '../../../../data/steam/store/screenshots');
module.exports = async a => {
  await L.login(a);
  await a.eval("if(HX.Onboard&&HX.Onboard.active)HX.Onboard.end()");
  await L.progress(a);
  for (const tab of ['research', 'sectors', 'mats', 'chests', 'events', 'research', 'sectors']) {
    await a.eval(`HX.UI.show('${tab}')`);
    await a.sleep(3000);
    await a.shot(path.join(OUT, 'menu-' + tab + '.png'));
  }
};
