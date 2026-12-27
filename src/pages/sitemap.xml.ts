import { getCollection } from 'astro:content';
import { redirects } from '../data/redirects.mjs';
export async function GET({ site }: { site: URL }) {
  const root = new URL(import.meta.env.BASE_URL, site).href.replace(/\/+$/, '');
  const files = Object.keys(import.meta.glob('./**/*.astro')).filter((f) => !f.includes('[') && !f.includes('404'));
  const fixed = files.map((f) => f.replace('./', '/').replace(/index\.astro$/, '').replace(/\.astro$/, '/'));
  const posts = (await getCollection('posts', (p) => p.data.full)).map((p) => `/${p.data.section}/${p.id}/`);
  const dyn = ['services/movie-securitization', 'services/music-securitization', 'services/patent-securitization', 'products/ip-securities', 'products/movie-securities', 'products/music-securities', 'ip-securities-types/intellectual-property-ownership-shares-ipos', 'ip-securities-types/intellectual-property-licensing-shares-ipls', 'ip-securities-types/intellectual-property-assignment-shares-ipas', 'partners/deschenaux-barber-partners', 'partners/swiss-financiers', 'team/gene-massey', 'team/aston-messiqa'].map((s) => `/${s}/`);
  const all = [...new Set([...fixed, ...posts, ...dyn])].filter((u) => !(u in redirects)).sort();
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((u) => `  <url><loc>${root}${u}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
}
