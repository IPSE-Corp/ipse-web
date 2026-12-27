// Board layouts and rows transcribed from the five market-sector displays on the previous site.
// Example rows carry names and references only; their price and volume columns show a dash.
export interface Sector { id: string; name: string; line: string; href?: string; columns: string[]; rows: string[][]; own: boolean }

export const sectors: Sector[] = [
  {
    id: 'movie-project', name: 'Movie Project', line: 'Finance new movies', href: '/ips-markets/movie-project-market-sector/', own: true,
    columns: ['Name', 'Type', 'Symbol', 'Stage', 'Author', 'Cast', 'Dir', 'Prod', 'Bud.M', 'IPS.T', 'IPS.M', 'IIPRO.$', 'Raised %'],
    rows: [
      ['Cryptokings', 'Movie', 'KCPM', 'Development', 'Richard Maldonado', 'TBD', 'TBD', 'Crypto Kings LLC', '$120.0', 'O', '100.0', '1.20', '0%'],
      ['First Cut', 'Movie', '', 'Development', 'Marc Deschenaux', '', 'Bill Sarine', 'Dionysos Entertainment', '$15.0', 'L', '5.0', '3.00', '0%'],
      ['Master Coach', 'TV Series', 'MCTS', 'Development', 'Marc Deschenaux', 'Oksana Lada', 'Bill Sarine', '', '$5.0', 'O', '1.0', '5.00', '0%'],
    ],
  },
  {
    id: 'film', name: 'Film', line: 'Films already made', href: '/ips-markets/film-market-sector/', own: false,
    columns: ['Name', 'Date', 'Symbol', 'Author', 'Cast', 'Dir', 'Prod', 'Bud', 'IIPRO.$', 'Rev.M', 'IPS.T', 'IPS.M', 'Ask', 'Last', 'Bid', 'Ask.V', 'Last.V', 'Bid.V'],
    rows: [
      ['Titanic', '1997', 'Titn', '', 'L. DiCaprio, K. Winslet', 'J. Cameron', 'Paramount, 20th Century Fox', '', '', '', 'L', '', '', '', '', '', '', ''],
      ['Wall Street', '1987', 'WaSt', 'O. Stone', 'M. Douglas, C. Sheen', 'O. Stone', '20th Century Fox', '', '', '', 'O', '', '', '', '', '', '', ''],
      ['The Godfather', '1972', 'Godf', 'M. Puzo', 'M. Brando, A. Pacino', 'F. Coppola', 'Paramount Pictures', '', '', '', 'R', '', '', '', '', '', '', ''],
      ['Star Wars', '1977', 'SWar', 'G. Lucas', 'M. Hamill, C. Fisher', 'G. Lucas', 'Lucasfilm', '', '', '', 'R', '', '', '', '', '', '', ''],
      ['Forrest Gump', '1994', 'ForG', 'W. Groom', 'T. Hanks', 'R. Zemeckis', 'Paramount Pictures', '', '', '', 'L', '', '', '', '', '', '', ''],
      ['A Passage to India', '1984', 'APTI', 'E.M. Forster', 'J. Davis, V. Banerjee', 'D. Lean', 'Columbia', '', '', '', 'O', '', '', '', '', '', '', ''],
    ],
  },
  {
    id: 'patent-project', name: 'Patent Project', line: 'Inventions in progress', own: true,
    columns: ['Name', 'Patent Nr', 'Type', 'Date', 'Symbol', 'Stage', 'Author', 'Owner', 'Bud.M', 'IIPRO.$', 'IPS.T', 'IPS.M', 'Raised %'],
    rows: [
      ['The Wrapper', 'P25053US00', 'BM', '11-Aug-22', 'WRPRBM', '', 'Marc Deschenaux', 'Marc Deschenaux', '', '', 'L', '', ''],
      ['IP Securitization', 'P24934US02', 'BM', '11-Aug-22', 'IPSBM', 'Granted', 'Marc Deschenaux', 'Intellectual Property Securities Corporation', '', '', 'R', '', ''],
    ],
  },
  {
    id: 'patent', name: 'Patent', line: 'Granted patents', own: false,
    columns: ['Name', 'Patent Nr', 'Date', 'Symbol', 'Author', 'Owner', 'Bud.M', 'IIPRO.$', 'Rev.M', 'IPS.T', 'IPS.M', 'Ask', 'Last', 'Bid', 'Ask.V', 'Bid.V'],
    rows: [
      ['iPhone (Various Patents)', '7479949', '2007', 'iPhone', 'Apple Inc.', 'Apple Inc.'],
      ['Amazon One-Click Purchase', '5960411', '1997', 'OneClick', 'Amazon', 'Amazon'],
      ['CRISPR-Cas9 Gene Editing', '8697359', '2014', 'CRISPR', 'Broad Institute', 'Broad Institute'],
      ['Sovaldi (Sofosbuvir)', '7964580', '2003', 'SOFOS', 'Gilead Sciences', 'Gilead Sciences'],
      ['Google PageRank Algorithm', '6285999', '1998', 'PageRank', 'Larry Page', 'Google LLC'],
      ['Humira (Adalimumab)', '6090382', '1997', 'HUMIRA', 'AbbVie Inc.', 'AbbVie Inc.'],
    ].map((r) => [...r, ...Array(10).fill('')]),
  },
  {
    id: 'carbon', name: 'Carbon Credits', line: 'Real-world assets', own: false,
    columns: ['Ticker', 'Origin', 'Last Price', 'Last.V', 'Last Date', 'Issuer', 'Credit Type', 'Regulator', 'Standard', 'IPS.T', 'IPS.M', 'Ask', 'Last', 'Bid', 'Ask.V', 'Bid.V'],
    rows: [
      ['CC03', 'India Agric', 'EUA', 'UNFCCC', 'Standard D'], ['CC05', 'Indonesia Renew. Energy', 'CER', 'ISO', 'Standard D'], ['CC02', 'Kenya Forestry', 'VER', 'UNFCCC', 'Standard C'],
      ['CC04', 'India Energy', 'VCU', 'CDM', 'Standard C'], ['CC03', 'Colombia Forestry', 'REDD+', 'UNFCCC', 'Standard A'], ['CC01', 'India Agric', 'VCU', 'ISO', 'Standard E'],
    ].map(([a, b, c, d, e]) => [a, b, '', '', '', '', c, d, e, '', '', '', '', '', '', '']),
  },
];

export const movieColumns: [string, string, string][] = [
  ['Movie Name', 'Name', 'The first column contains the name of the movie in English. Movie titles can change significantly when translated into other languages.'],
  ['Release Date/Year', 'Date', 'The second column shows the release date or year. If the movie was released last year or earlier, it displays the release year. Otherwise, it indicates the two-digit month and year of the current year.'],
  ['Symbol', 'Symbol', 'The third column provides the movie’s symbol. In cases where two or more movies share the same name, which is common, the last two digits of the symbol represent the release date.'],
  ['Author/s', 'Author', 'The fourth column lists the author(s) of the screenplay. It does not include the author(s) of any book that may have inspired the screenplay.'],
  ['Main Cast', 'Cast', 'The fifth column lists the main cast of the movie.'],
  ['Director/s', 'Dir', 'The sixth column lists the director(s) of the movie.'],
  ['Producer(s)', 'Prod', 'The seventh column lists the main producer(s) of the movie.'],
  ['Budget', 'Bud', 'The eighth column indicates the movie’s budget.'],
  ['IIPRO Price', 'IIPRO.$', 'The ninth column shows the price of the IPS on the day of the Initial Intellectual Property Rights Offering (IIPRO).'],
  ['IPS Type', 'IPS.T', 'The tenth column indicates the type of IPS, which could be Ownership, Licensing, or Royalties only.'],
  ['Total IPS Issued', 'IPS.M', 'The eleventh column states the total number of IPS issued, expressed in millions.'],
  ['Ask Price', 'Ask', 'The twelfth column lists the price currently being asked by the offer.'],
  ['Last Price', 'Last', 'The thirteenth column provides the last price recorded.'],
  ['Bid Price', 'Bid', 'The fourteenth column lists the price currently being bid by the demand.'],
  ['Ask Volume', 'Ask.V', 'The fifteenth column measures the volume of the offer.'],
  ['Last Price Volume', 'Last.V', 'The sixteenth column states the volume associated with the last price recorded, in thousands.'],
  ['Bid Volume', 'Bid.V', 'The seventeenth column measures the volume of the demand, in thousands.'],
];

export const filmColumns: [string, string, string][] = [
  ['Movie Name', 'Name', 'The first column is simply the name of the movie in English. The name of a movie can completely change after its translation into another language.'],
  ['Release Date or Year', 'Date', 'If the movie was released last year or before, it shows the release year. Otherwise, it contains the double digits month and year of the current year.'],
  ['Symbol', 'Symbol', 'When two or more movies have the exact same name, which is frequent, the last two digits of the symbol are the release date.'],
  ['Author/s', 'Author', 'The author/s of the screenplay, not the author/s of the book the screenplay was inspired from, if any.'],
  ['Main Cast', 'Cast', 'The main cast, abbreviated Cast.'],
  ['Director/s', 'Dir', 'The director/s, abbreviated Dir.'],
  ['Main Producer/s', 'Prod', 'The main producer/s, abbreviated Prod.'],
  ['Budget', 'Bud', 'The budget of the movie, abbreviated Bud.'],
  ['IIPRO Price', 'IIPRO.$', 'The price of the IPS the day of the Initial Intellectual Property Rights Offering (IIPRO).'],
  ['Aggregated Revenue', 'Rev.M', 'The aggregated revenue of the movie to date in millions of US Dollars.'],
  ['Type of IPS', 'IPS.T', 'Ownership, Licensing, or Royalties only.'],
  ['Total IPS Issued', 'IPS.M', 'The total number of IPS issued, in millions.'],
  ['Price Asked', 'Ask', 'The price asked by the offer.'],
  ['Last Price', 'Last', 'The last price made.'],
  ['Price Bid', 'Bid', 'The price bid by the demand.'],
  ['Volume of the Offer', 'Ask.V', 'Sizes the volume of the offer.'],
  ['Volume of the Last Price', 'Last.V', 'The volume of the last price made, in thousands.'],
  ['Volume of the Demand', 'Bid.V', 'Sizes the volume of the demand, in thousands.'],
];
