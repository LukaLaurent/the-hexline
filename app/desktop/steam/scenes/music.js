const L = require('./lib');
const path = require('path');
const fs = require('fs');
const OUT = path.resolve(__dirname, '../../../../data/steam/build/trailer/music.pcm');
const PLAN = [[0, 'menu'], [4, 'game'], [22, 'boss'], [30, 'game']];
const TOTAL = 48;
module.exports = async a => {
  await L.login(a);
  await a.eval("if(HX.Onboard&&HX.Onboard.active)HX.Onboard.end()");
  await a.eval("HX.Sound.on = false; HX.Sound.music(false);");
  await a.sleep(1500);
  await a.eval(`(async()=>{const c=__ctxs[0]; await c.resume(); HX.Sound.mood('menu'); HX.Sound.vol = .5; HX.Sound.music(true); return c.state})()`);
  await a.sleep(1200);
  a.log('ctx', await a.eval("__ctxs.length + ' ' + __ctxs[0].state + ' ' + __ctxs[0].sampleRate + ' ' + !!__ctxs[0].__tap"));
  await a.eval("__ctxs[0].__rec.on = true");
  const t0 = Date.now();
  for (const [t, m] of PLAN) { while (Date.now() - t0 < t * 1000) await a.sleep(20); await a.eval(`HX.Sound.mood('${m}')`); a.log('mood', m, ((Date.now() - t0) / 1000).toFixed(2)); }
  while (Date.now() - t0 < TOTAL * 1000) await a.sleep(50);
  const b64 = await a.eval(`(()=>{const r=__ctxs[0].__rec; r.on=false; const n=r.L.reduce((s,x)=>s+x.length,0); let pk=0; for(const a of r.L.concat(r.R)) for(const v of a) pk=Math.max(pk,Math.abs(v)); const g=pk>0?.89/pk:1; const out=new Int16Array(n*2); let o=0; for(let i=0;i<r.L.length;i++){const l=r.L[i],rr=r.R[i]; for(let j=0;j<l.length;j++){out[o++]=Math.max(-32767,Math.min(32767,l[j]*g*32767)); out[o++]=Math.max(-32767,Math.min(32767,rr[j]*g*32767));}} window.__pk=pk; const u=new Uint8Array(out.buffer); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s);})()`);
  const buf = Buffer.from(b64, 'base64');
  fs.writeFileSync(OUT, buf);
  a.log('music', (buf.length / 4 / 48000).toFixed(1) + ' s', 'peak', await a.eval('__pk'));
};
