// Verifies every internal link, anchor and asset in dist/, for whatever path the site was built for.
// Letter case must match exactly, as it must on GitHub Pages. Run after a build.
import fs from 'node:fs'; import path from 'node:path';
const base = (process.env.BASE_PATH ?? '').replace(/\/+$/, ''); const root = 'dist'; const files = new Set();
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.add(p); } })(root);
const pages = [...files].filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((p) => [p, fs.readFileSync(p, 'utf8')]));
const ids = Object.fromEntries(pages.map((p) => [p, new Set([...html[p].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let bad = 0, n = 0; const fail = (...a) => { console.log(...a); bad++; };
const check = (u, p) => {
  if (/^(https?:|mailto:|tel:|data:|#%)/.test(u) || !u) return; n++;
  let [f, h] = u.split('#'); f = f.split('?')[0]; let t = p;
  if (f.startsWith('/')) { if (base && f !== base + '/' && !f.startsWith(base + '/')) return fail('outside', base, u, 'in', p); t = path.join(root, decodeURIComponent(f.slice(base.length))); }
  else if (f) t = path.join(path.dirname(p), decodeURIComponent(f));
  if (f && (f.endsWith('/') || !path.extname(t))) t = path.join(t, 'index.html');
  if (!files.has(t)) fail('missing', u, 'in', p); else if (h && t.endsWith('.html') && !ids[t].has(decodeURIComponent(h))) fail('no anchor', u, 'in', p);
};
for (const p of pages) {
  const s = html[p].replace(/&amp;|&#38;/g, '&');
  for (const m of s.matchAll(/\s(?:href|src|poster|action)="([^"]*)"/g)) check(m[1], p);
  for (const m of s.matchAll(/\ssrcset="([^"]+)"/g)) for (const c of m[1].split(/,\s+/)) check(c.trim().split(/\s+/)[0], p);
  for (const m of s.matchAll(/url\((?:&quot;|['"])?([^)'"&]+)/g)) check(m[1], p);
  for (const m of s.matchAll(/content="\d+;\s*url=([^"]+)"/gi)) check(m[1], p);
}
console.log(`${pages.length} pages, ${n} internal references, ${bad} problems${base ? `, served from ${base}/` : ''}`); process.exit(bad ? 1 : 0);
