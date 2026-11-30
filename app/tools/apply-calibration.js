const fs = require('fs');
const path = require('path');

const out = {};
for (const s of [2, 3, 4, 5]) {
  const f = path.join(__dirname, `calibration-${s}.json`);
  if (fs.existsSync(f)) Object.assign(out, JSON.parse(fs.readFileSync(f, 'utf8')));
}
const file = path.join(__dirname, '..', 'src', 'data.js');
const src = fs.readFileSync(file, 'utf8').replace(/HX\.CALIBRATED = \{[^}]*\};/, `HX.CALIBRATED = ${JSON.stringify(out).replace(/,/g, ', ').replace(/:/g, ': ')};`);
fs.writeFileSync(file, src);
console.log(Object.keys(out).length, 'levels calibrated');
