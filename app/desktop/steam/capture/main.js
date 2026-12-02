const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const dsf = (process.argv.find(x => x.startsWith('--dsf=')) || '--dsf=1').slice(6);
app.commandLine.appendSwitch('force-device-scale-factor', dsf);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-http-cache');
const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const W = +(arg('w') || 1920), H = +(arg('h') || 1080);
const scene = arg('scene');
const out = arg('out');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: W, height: H, useContentSize: true, show: false, frame: false, transparent: process.argv.includes('--transparent'), backgroundColor: process.argv.includes('--transparent') ? '#00000000' : '#070b16', webPreferences: Object.assign({ offscreen: false, backgroundThrottling: false, paintWhenInitiallyHidden: true }, arg('preload') ? { preload: path.resolve(arg('preload')), contextIsolation: false, sandbox: false } : {}) });
  win.setContentSize(W, H);
  const log = (...a) => { process.stdout.write(a.join(' ') + '\n'); };
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 2) log('console', msg.slice(0, 300)); });
  const api = {
    W, H, out, log,
    win,
    eval: code => win.webContents.executeJavaScript(code, true),
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    async goto(url) { await win.loadURL(url); },
    async until(code, ms = 30000) { const t = Date.now(); while (Date.now() - t < ms) { try { if (await api.eval(code)) return true; } catch (e) { } await api.sleep(200); } throw new Error('timeout ' + code); },
    async shot(file, rect) {
      win.webContents.invalidate();
      await api.sleep(250);
      const img = await win.webContents.capturePage(rect);
      const buf = file.endsWith('.png') ? img.toPNG() : img.toJPEG(94);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, buf);
      return img.getSize();
    },
    async size(w, h) { win.setContentSize(w, h); await api.sleep(300); },
    async frame(file) { const img = await win.webContents.capturePage(); fs.writeFileSync(file, img.toJPEG(95)); }
  };
  try { await require(path.resolve(scene))(api); } catch (e) { log('ERROR', e.stack); }
  app.exit(0);
});
