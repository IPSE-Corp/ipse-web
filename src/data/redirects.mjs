// Every retired URL from the previous site, mapped to its new home.
// GitHub Pages serves these as small forwarding pages.
export const redirects = {
  '/history/': '/about/',
  '/about/innovation/': '/about/#innovation',
  '/about/financing/': '/about/#financing',
  '/values/accessibility/': '/about/#values',
  '/values/security/': '/about/#values',
  '/products/movie-dvd/': '/products/movie-securities/',
  '/products/music-cds/': '/products/music-securities/',
  '/publications/': '/articles/',
  '/uncategorized/intellectual-property-definition/': '/knowledge/intellectual-property-definition/',
  '/patents/issued/system-and-method-for-transactions-relating-to-intellectual-property-securities/': '/patents/#us-12548078',
  '/patents/licenses/universal-securities-wrapper/': '/patents/#us-12505486',
  '/patents/applications/ipse-files-patent-for-securitizor/': '/patents/#app-64142517',
  '/actions/action-1/': '/patents/',
  '/market/': '/ips-markets-sectors/',
  '/financial/': '/models/',
  '/assumptions/': '/models/',
  '/projections/': '/models/',
  '/presentations/': '/ipo/',
  '/shareholder-login/': '/shareholders/',
  '/shareholders/financial-statements/': '/shareholders/',
  '/shareholders/profits-losses/': '/shareholders/',
  '/shareholders/auditors-notes/': '/shareholders/',
  '/shareholders/history/': '/shareholders/',
  '/docs/shareholders-data-room/': '/shareholders/',
  '/docs/shareholders-data-room/shareholders-meetings/': '/shareholders/',
  '/teaser/': '/disclaimer/',
  '/teaser/disclaimer/': '/disclaimer/',
  '/encyclopedia/': '/knowledge/',
  '/securitizations/movies/': '/securitizations/',
  '/securitizations/movies/exodus-entertainment-studios/': '/securitizations/',
};

// Addresses of the previous static export that ended in a file name.
export const oldFiles = Object.fromEntries(
  ['management', 'advisors', 'directors', 'partners', 'about', 'knowledge', 'press', 'news', 'articles', 'invest/pitch', 'invest/pitch-card', 'documentation', 'models', 'ipo-planning', 'ipo', 'meetings', 'faq', 'ip-securities-types', 'contact']
    .map((p) => [`${p}/${p.split('/').pop()}.html`, `/${p}/`])
    .concat([['financial/financial.html', '/models/'], ['assumptions/assumptions.html', '/models/'], ['presentations/presentations.html', '/ipo/'], ['history/history.html', '/about/']]),
);
