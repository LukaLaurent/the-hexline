const { app, BrowserWindow, shell, ipcMain, Menu } = require('electron');
const http = require('http');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const SITE = 'https://hexline.novafox.fr/';
const START = SITE + '?app=desktop';
const ZOOMS = [.8, .9, 1, 1.1, 1.25, 1.5];
let win = null;
let srv = null;

app.setAppUserModelId('fr.novafox.hexline');
app.commandLine.appendSwitch('disable-http-cache');
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

const prefFile = () => path.join(app.getPath('userData'), 'desktop.json');
let prefs = { fsStart: true, zoom: 1 };
function loadPrefs() {
  try { const p = JSON.parse(fs.readFileSync(prefFile(), 'utf8')); if (typeof p.fsStart === 'boolean') prefs.fsStart = p.fsStart; if (ZOOMS.includes(p.zoom)) prefs.zoom = p.zoom; } catch (e) { }
}
function savePrefs() {
  try { fs.mkdirSync(path.dirname(prefFile()), { recursive: true }); fs.writeFileSync(prefFile(), JSON.stringify(prefs)); } catch (e) { }
}

const page = ok => `<!doctype html><html><head><meta charset="utf-8"><title>The Hexline</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#24124a,#070b16 65%);font-family:'Segoe UI',sans-serif;color:#e8eeff}
.c{text-align:center;padding:40px 48px;border-radius:22px;background:#0b0f24;border:2px solid transparent;background:linear-gradient(#0b0f24,#0b0f24) padding-box,linear-gradient(120deg,#ff4fd8,#a78bff,#35e0ff) border-box;box-shadow:0 0 30px rgba(255,79,216,.35)}
h1{margin:0 0 10px;font-size:30px;letter-spacing:.12em;text-shadow:0 0 8px #ff4fd8,0 0 20px #a78bff}
p{margin:6px 0;color:#9aa6c8;font-size:16px}
</style></head><body><div class="c"><h1>THE HEXLINE</h1>${ok
  ? '<p>Signed in. You can close this tab and go back to the game.</p><p>Connexion réussie. Vous pouvez fermer cet onglet et revenir au jeu.</p>'
  : '<p>Sign-in did not finish. Go back to the game and try again.</p><p>La connexion n’a pas abouti. Revenez au jeu et réessayez.</p>'}</div></body></html>`;

function stopServer() {
  if (srv) { try { srv.close(); } catch (e) { } srv = null; }
}

function create() {
  loadPrefs();
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 560, fullscreen: prefs.fsStart,
    backgroundColor: '#070b16', title: 'The Hexline', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith(SITE) || url.startsWith('file:')) return;
    e.preventDefault();
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
  });
  win.webContents.on('did-finish-load', () => win.webContents.setZoomFactor(prefs.zoom));
  win.webContents.on('did-fail-load', (e, code, desc, url, main) => { if (main && code !== -3) win.loadFile(path.join(__dirname, 'offline.html')); });
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  const flush = () => { try { win.webContents.session.flushStorageData(); } catch (e) { } };
  win.flush = flush;
  win.on('close', flush);
  setInterval(() => { if (win) flush(); }, 30000);
  win.webContents.on('did-finish-load', () => setTimeout(() => { if (win) flush(); }, 4000));
  win.on('closed', () => { win = null; stopServer(); });
  let healed = 0;
  win.webContents.on('did-finish-load', () => {
    const url = win.webContents.getURL();
    if (!url.startsWith(SITE)) return;
    setTimeout(() => {
      if (!win) return;
      win.webContents.executeJavaScript("!!(window.HX && HX.UI && HX.Play && HX.Splash)").then(ok => {
        if (!ok && win && healed < 3) { healed++; win.webContents.reloadIgnoringCache(); }
      }).catch(() => { });
    }, 1500);
  });
  win.loadURL(START);
}

ipcMain.on('retry', () => { if (win) win.loadURL(START); });
ipcMain.on('fullscreen', (e, on) => { if (win) win.setFullScreen(typeof on === 'boolean' ? on : !win.isFullScreen()); });
ipcMain.on('quit', () => { if (win && win.flush) win.flush(); setTimeout(() => app.quit(), 300); });
ipcMain.handle('prefs', () => ({ fsStart: prefs.fsStart, zoom: prefs.zoom, zooms: ZOOMS, fs: !!(win && win.isFullScreen()) }));
ipcMain.on('pref', (e, k, v) => {
  if (k === 'fsStart' && typeof v === 'boolean') prefs.fsStart = v;
  else if (k === 'zoom' && ZOOMS.includes(v)) { prefs.zoom = v; if (win) win.webContents.setZoomFactor(v); }
  else return;
  savePrefs();
});

ipcMain.on('signin', (e, client) => {
  if (typeof client !== 'string' || !/^[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(client)) return;
  stopServer();
  const state = crypto.randomBytes(12).toString('hex'), nonce = crypto.randomBytes(16).toString('hex');
  const s = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname !== '/cb' || u.searchParams.get('state') !== state) { res.writeHead(404); res.end(); return; }
    const tk = u.searchParams.get('id_token');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(page(!!tk));
    setTimeout(stopServer, 1000);
    if (tk && win) {
      const h = new URLSearchParams({ id_token: tk, nonce });
      win.loadURL(START + '&s=' + Date.now() + '#' + h.toString());
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  srv = s;
  s.listen(0, '127.0.0.1', () => {
    shell.openExternal('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: client, redirect_uri: SITE, response_type: 'id_token', scope: 'openid profile', prompt: 'select_account', nonce, state: 'desk.' + s.address().port + '.' + state }));
  });
  setTimeout(() => { if (srv === s) stopServer(); }, 10 * 60000);
});

app.whenReady().then(create);
app.on('before-quit', () => { if (win && win.flush) win.flush(); });
app.on('window-all-closed', () => app.quit());
