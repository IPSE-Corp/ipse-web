// Serves dist/ the way GitHub Pages does, to test a build before publishing it:
// project path, exact letter case, /folder redirected to /folder/, and 404.html for anything missing.
//   npm run build:pages && npm run preview:pages
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const base = process.env.BASE_PATH ?? '/ipse-web', port = +(process.env.PORT ?? 4400), root = path.resolve('dist');
const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2', xml: 'application/xml', txt: 'text/plain' };
const exact = (rel) => { let d = root; for (const part of rel.split('/').filter(Boolean)) { if (!fs.existsSync(d) || !fs.statSync(d).isDirectory() || !fs.readdirSync(d).includes(part)) return null; d = path.join(d, part); } return d; };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); const p = decodeURIComponent(u.pathname);
  const send = (f, code = 200) => { r.writeHead(code, { 'content-type': types[path.extname(f).slice(1)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(r); };
  const missing = () => send(path.join(root, '404.html'), 404);
  if (base && p !== base && !p.startsWith(base + '/')) { r.writeHead(404); return r.end('Outside the project path'); }
  if (p === base && base) { r.writeHead(301, { location: base + '/' }); return r.end(); }
  const f = exact(p.slice(base.length)); if (!f) return missing();
  if (fs.statSync(f).isDirectory()) { if (!p.endsWith('/')) { r.writeHead(301, { location: p + '/' + u.search }); return r.end(); } const i = path.join(f, 'index.html'); return fs.existsSync(i) ? send(i) : missing(); }
  send(f);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
