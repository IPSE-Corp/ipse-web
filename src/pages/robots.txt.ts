export const GET = ({ site }: { site: URL }) => new Response(`User-agent: *\nAllow: /\nSitemap: ${new URL(import.meta.env.BASE_URL, site).href.replace(/\/+$/, '')}/sitemap.xml\n`);
