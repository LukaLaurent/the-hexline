const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HOME = process.env.HEXLINE_HOME || path.join(ROOT, '..');
const LOGS = path.join(HOME, 'logs');
const PORT = Number(process.env.HEXLINE_PORT || process.argv[2] || 5210);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

fs.mkdirSync(LOGS, { recursive: true });
function log(level, msg) {
  const d = new Date(), file = path.join(LOGS, `hexline-${d.toISOString().slice(0, 10)}.log`);
  fs.appendFileSync(file, `${d.toISOString()} [${level}] ${msg}\n`);
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/log') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 8000) req.destroy(); });
    req.on('end', () => { try { const j = JSON.parse(body); log(String(j.level || 'info').slice(0, 10), String(j.msg || '').replace(/\s+/g, ' ').slice(0, 2000)); } catch (e) { } res.writeHead(204); res.end(); });
    return;
  }
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url));
  if (!file.startsWith(ROOT) || file.includes(`${path.sep}tools${path.sep}`)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => { log('info', `server on ${PORT}`); console.log(`The Hexline on http://localhost:${PORT}`); });
