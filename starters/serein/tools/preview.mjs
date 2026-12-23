// Shows the website on this computer: node tools/preview.mjs
// It only answers this computer, and it needs nothing installed besides Node.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'site');
const starter = JSON.parse(readFileSync(join(root, 'starter.json'), 'utf8'));
// the name in site/js/settings.js, so it is the owner's own name once they have changed it
const name = () => { try { return /\bbrand\s*:\s*(['"`])(.+?)\1/.exec(readFileSync(join(site, 'js', 'settings.js'), 'utf8'))[2]; } catch { return starter.name; } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

const server = createServer((req, res) => {
  const stop = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(text); };
  if (req.method !== 'GET' && req.method !== 'HEAD') return stop(405, 'Only reading is possible here.');
  let path; try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return stop(400, 'Bad address'); }
  let file = resolve(site, '.' + path);
  if (file !== site && !file.startsWith(site + sep)) return stop(403, 'Outside the website');
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return stop(404, 'Not found: ' + path);
  const { size, mtimeMs } = statSync(file), tag = `"${size}-${Math.round(mtimeMs)}"`;
  const head = { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: tag, 'Accept-Ranges': 'bytes' };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
  const part = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let from = 0, to = size - 1, code = 200;
  if (part && (part[1] || part[2])) {
    from = part[1] ? +part[1] : Math.max(0, size - +part[2]); to = part[1] && part[2] ? Math.min(+part[2], size - 1) : size - 1;
    if (from > to) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
    code = 206; head['Content-Range'] = `bytes ${from}-${to}/${size}`;
  }
  head['Content-Length'] = size ? to - from + 1 : 0;
  res.writeHead(code, head);
  if (req.method === 'HEAD' || !size) return res.end();
  createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res);
});

const fixed = process.env.PORT ? +process.env.PORT : 0;
let port = fixed || +(process.argv[2] || starter.port), tries = 0;
server.on('error', e => {
  if (e.code === 'EADDRINUSE' && !fixed && tries++ < 30) return server.listen(++port, '127.0.0.1');
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use by another program. Start again with another number: node tools/preview.mjs ${port + 1}` : e.message);
  process.exit(1);
});
server.on('listening', () => console.log(`${name()} is ready: http://localhost:${port}`));
server.listen(port, '127.0.0.1');
