const path = require('path');
module.exports = async a => {
  const f = process.argv.find(x => x.startsWith('--file=')).slice(7);
  const t = +(process.argv.find(x => x.startsWith('--t=')) || '--t=1.5').slice(4);
  const fs = require('fs'), html = path.join(path.dirname(f), 'vcheck.html');
  fs.writeFileSync(html, '<body style="margin:0;background:#000"><video id=v muted style="width:100vw;height:100vh"></video></body>');
  await a.win.loadFile(html);
  const r = await a.eval(`new Promise(res=>{const v=document.getElementById('v');v.onerror=()=>res('error '+(v.error&&v.error.code));v.onloadedmetadata=()=>{v.currentTime=${t};};v.onseeked=()=>res({d:v.duration,w:v.videoWidth,h:v.videoHeight,audio:v.mozHasAudio||v.webkitAudioDecodedByteCount>0||(v.audioTracks?v.audioTracks.length:'?')});v.src=${JSON.stringify(path.basename(f))};})`);
  a.log(JSON.stringify(r));
  await a.shot('C:/Users/luka/AppData/Local/Temp/hx-vcheck.jpg');
};
