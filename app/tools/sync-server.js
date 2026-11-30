const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'src');
const dst = path.join(__dirname, '..', 'server', 'supabase', 'functions', 'submit-run');
for (const f of ['data.js', 'engine.js', 'ranked.js']) fs.copyFileSync(path.join(src, f), path.join(dst, f));
console.log('Copied data.js, engine.js and ranked.js to', dst);
