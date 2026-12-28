import { defineConfig } from 'astro/config';
import { redirects } from './src/data/redirects.mjs';
import { basePath } from './scripts/base-path.mjs';

// Set by the GitHub Pages workflow. Unset, the site builds for the root of ipsecorp.com.
const origin = (process.env.SITE_ORIGIN || 'https://ipsecorp.com').replace(/^http:/, 'https:');
const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');

export default defineConfig({
  site: origin,
  base: base || '/',
  trailingSlash: 'always',
  redirects,
  integrations: [basePath(base, origin)],
  build: { inlineStylesheets: 'never' },
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
  // Keeps the -webkit- prefixes that Safari 16 and 17 need for the glass and the logo masks.
  vite: { build: { cssTarget: ['safari16', 'ios16', 'chrome111', 'firefox115'] } },
});
