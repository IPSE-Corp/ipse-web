// Lets the site live at any address: the root of a domain, or a project path such as /ipse-web/.
// Astro prefixes the files it generates. This prefixes every other root address in the built
// pages, and adds small forwarding pages for the /about/about.html addresses of the old site.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { oldFiles } from '../src/data/redirects.mjs';

const walk = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p, out) : out.push(p); } return out; };

export const basePath = (base, origin) => ({
  name: 'base-path',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const root = fileURLToPath(dir);
      for (const [from, to] of Object.entries(oldFiles)) {
        fs.mkdirSync(path.join(root, path.dirname(from)), { recursive: true });
        fs.writeFileSync(path.join(root, from), `<!doctype html><title>Moved</title><meta http-equiv="refresh" content="0;url=${to}"><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><a href="${to}">This page has moved</a>`);
      }
      if (!base) return;
      // Prefix an address only if it names something in the build, so nothing is prefixed twice.
      const top = new Set(fs.readdirSync(root));
      const fix = (u) => { if (u === '/') return `${base}/`; const first = u.slice(1).split(/[/?#]/)[0]; return top.has(first) ? base + u : u; };
      let n = 0;
      for (const f of walk(root).filter((f) => f.endsWith('.html'))) {
        const s = fs.readFileSync(f, 'utf8');
        const t = s
          .replace(/(\s(?:href|src|action|poster|content)=")(\/(?!\/)[^"]*)"/g, (_, a, u) => { const v = fix(u); if (v !== u) n++; return `${a}${v}"`; })
          .replace(/(url\((?:&quot;|&#39;|['"])?)(\/(?!\/)[^)'"&]*)/g, (_, a, u) => { const v = fix(u); if (v !== u) n++; return a + v; })
          .replace(/(content="\d+;\s*url=)(\/(?!\/)[^"]*)"/gi, (_, a, u) => { const v = fix(u); if (v !== u) n++; return `${a}${v}"`; });
        const c = t.replace(new RegExp(`(rel="canonical" href="${origin})(/(?!${base.slice(1)}/)[^"]*)"`), `$1${base}$2"`);
        if (c !== s) fs.writeFileSync(f, c);
      }
      logger.info(`${n} addresses prefixed with ${base}`);
    },
  },
});
