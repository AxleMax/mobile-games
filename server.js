/* Zero-install local server. Only the four public application files are served. */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
function option(name, fallback) { const index = args.indexOf(name); return index < 0 ? fallback : args[index + 1]; }
const host = option('--host', '127.0.0.1');
const port = Number(option('--port', process.env.PORT || 4173));
if (!host || !Number.isInteger(port) || port < 1 || port > 65535) { console.error('Usage: node server.js [--host 127.0.0.1] [--port 4173]'); process.exit(1); }
const files = { '/':['index.html','text/html; charset=utf-8'], '/index.html':['index.html','text/html; charset=utf-8'], '/app.js':['app.js','application/javascript; charset=utf-8'], '/games.js':['games.js','application/javascript; charset=utf-8'], '/research.js':['research.js','application/javascript; charset=utf-8'] };
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = new URL(req.url, 'http://localhost').pathname; } catch (_) { res.writeHead(400); res.end(); return; }
  if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405, { Allow:'GET, HEAD' }); res.end(); return; }
  if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  const file = files[pathname];
  if (!file) { res.writeHead(404, { 'Content-Type':'text/plain; charset=utf-8' }); res.end('没有找到这个页面。'); return; }
  fs.readFile(path.join(__dirname, file[0]), (err, content) => {
    if (err) { res.writeHead(500, { 'Content-Type':'text/plain; charset=utf-8' }); res.end('文件读取失败，请检查项目是否完整。'); return; }
    res.writeHead(200, { 'Content-Type':file[1], 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : content);
  });
});
server.on('error', error => { console.error(`无法启动：${error.message}`); process.exitCode = 1; });
server.listen(port, host, () => console.log(`放学别走已开门：http://${host}:${port}\n按 Ctrl+C 停止。`));
