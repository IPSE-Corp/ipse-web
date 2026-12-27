const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
/** The address of a page as the site knows it, whatever path the site is served from. */
export const pagePath = (url: URL) => url.pathname.slice(base.length) || '/';

export const site = {
  name: 'Intellectual Property Securities Corporation',
  short: 'IPSE',
  email: 'info@ipsecorp.com',
  description:
    'Intellectual Property Securities Corporation is specialized in the securitization of intellectual property, offering an innovative, patented method and toolset to finance about any form of production from motion pictures to music, any invention through patents and copyrights.',
  linkedin: 'https://www.linkedin.com/company/ipsecorp',
  youtube: 'https://www.youtube.com/@IPSecurities',
};

export interface NavLink { label: string; href: string; note?: string; external?: boolean }
export interface NavGroup { label: string; href: string; intro: string; links: NavLink[] }

export const nav: NavGroup[] = [
  {
    label: 'Securitizor',
    href: '/securitizor/',
    intro: 'Contract-driven securitization of intellectual property.',
    links: [
      { label: 'The platform', href: '/securitizor/', note: 'Rights, attribution, valuation, subscription' },
      { label: 'IP securities types', href: '/ip-securities-types/', note: 'IPOS, IPLS and IPAS' },
      { label: 'Products', href: '/products/', note: 'IP, movie and music securities' },
      { label: 'Services', href: '/services/', note: 'Movie, music and patent securitization' },
      { label: 'IPS explained', href: '/intellectual-property-securities-explained/', note: 'What an IPS is, and how it trades' },
      { label: 'Patents', href: '/patents/', note: 'Issued, licensed and filed' },
    ],
  },
  {
    label: 'Markets',
    href: '/ips-markets-sectors/',
    intro: 'Five market sectors for a new class of securities.',
    links: [
      { label: 'Market sectors', href: '/ips-markets-sectors/', note: 'The five IPS boards' },
      { label: 'Movie projects', href: '/ips-markets/movie-project-market-sector/', note: 'Financing new movies' },
      { label: 'Films', href: '/ips-markets/film-market-sector/', note: 'Films already made' },
      { label: 'Securitizations', href: '/securitizations/', note: 'Exodus film and television slates' },
      { label: 'IIPRO', href: 'https://iipro.org/', note: 'Initial Intellectual Property Rights Offering', external: true },
      { label: 'Star Shooter', href: 'https://starshooter.us/', note: 'Financing for future IP', external: true },
    ],
  },
  {
    label: 'Company',
    href: '/about/',
    intro: 'Founded in 2014. Wall Street, Los Angeles, Geneva.',
    links: [
      { label: 'About IPSE', href: '/about/', note: 'History, mission and values' },
      { label: 'Management', href: '/management/', note: 'The officers' },
      { label: 'Directors', href: '/directors/', note: 'The board' },
      { label: 'Advisors', href: '/advisors/', note: 'The board of advisors' },
      { label: 'Partners', href: '/partners/', note: 'Legal and financial partners' },
      { label: 'Contact', href: '/contact/', note: 'Three offices' },
    ],
  },
  {
    label: 'Insights',
    href: '/news/',
    intro: 'News, press, research and film.',
    links: [
      { label: 'News', href: '/news/', note: 'Company announcements' },
      { label: 'Press', href: '/press/', note: 'Coverage of IPSE' },
      { label: 'Articles', href: '/articles/', note: 'IP finance, in depth' },
      { label: 'Knowledge', href: '/knowledge/', note: 'The groundwork' },
      { label: 'Videos', href: '/videos/', note: 'Presentations and talks' },
      { label: 'FAQ', href: '/faq/', note: 'Shares, incorporation, projections' },
    ],
  },
  {
    label: 'Investors',
    href: '/invest/',
    intro: 'Participate in the company building this market.',
    links: [
      { label: 'Invest', href: '/invest/', note: 'Where to start' },
      { label: 'Pitch', href: '/invest/pitch/', note: 'The full investment proposition' },
      { label: 'Pitch card', href: '/invest/pitch-card/', note: 'Ten points on one page' },
      { label: 'Business model', href: '/models/', note: 'Fees and revenue models' },
      { label: 'IPO', href: '/ipo/', note: 'Presentation and planning' },
      { label: 'Documentation', href: '/documentation/', note: 'Summaries and presentations' },
      { label: 'Meetings', href: '/meetings/', note: 'Shareholder and board calendar' },
      { label: 'Shareholders', href: '/shareholders/', note: 'Statements and records' },
    ],
  },
];

export const offices = [
  { id: 'new-york', name: 'Wall Street headquarters', lines: ['30 Wall Street, 8th floor', '10005 New York City, New York', 'United States of America'], phone: '+1 212 220 9304', tz: 'America/New_York', city: 'New York' },
  { id: 'los-angeles-office', name: 'Los Angeles branch office', lines: ['1334 Westwood Boulevard, Suite 6', '90024 Los Angeles, California', 'United States of America'], phone: '+1 310 871 3668', tz: 'America/Los_Angeles', city: 'Los Angeles' },
  { id: 'geneva', name: 'Geneva branch office', lines: ['Rue François Bonivard, 10', '6th Floor', '1201 Geneva, Switzerland'], phone: '+41 22 510 25 00', fax: '+41 22 510 25 01', tz: 'Europe/Zurich', city: 'Geneva' },
];

export const languages = [
  ['en', 'English'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['es', 'Español'], ['pt', 'Português'],
  ['ar', 'العربية'], ['fa', 'فارسی'], ['hy', 'Հայերեն'], ['zh-CN', '简体中文'], ['ru', 'Русский'],
];
