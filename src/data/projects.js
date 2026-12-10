/**
 * Portfolio content.
 *
 * Every entry below maps to a real file in /public/images/work that was supplied
 * by Zunaira Ali. Nothing here is stock imagery or invented client work. Client
 * engagements are limited to the three confirmed by her: Future Shine School,
 * Lerrey and Rozzey Cafe.
 *
 * `filters` drive the gallery chips. `ratio` is used to reserve space and stop
 * layout shift — it is the true aspect ratio of the supplied artwork, not a crop.
 */

export const filters = [
  { id: 'all', label: 'All Work' },
  { id: 'social', label: 'Social Media Posts' },
  { id: 'branding', label: 'Branding' },
  { id: 'menu', label: 'Menus & Print' },
  { id: 'identity', label: 'Logo & Identity' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'poster', label: 'Posters & Banners' },
];

export const pieces = [
  // ── ROZZEY CAFE ────────────────────────────────────────────────────────────
  {
    slug: 'rozzey-full-menu',
    group: 'rozzey',
    client: 'Rozzey Cafe',
    title: 'Rozzey Cafe — Full Food Menu',
    kind: 'Menu design',
    filters: ['menu', 'social'],
    ratio: '1217 / 1293',
    alt: 'Rozzey Cafe full food menu layout with flame logo, burger, pizza, sandwich, BBQ and beverage sections.',
    description:
      'The complete three-column menu: brand panel on the left, food categories through the centre and beverages, desserts and the BBQ platter on the right. Section headers were built as carved red banners so the eye can jump between categories at a glance.',
  },
  {
    slug: 'rozzey-menu-poster',
    group: 'rozzey',
    client: 'Rozzey Cafe',
    title: 'Rozzey Cafe — Gourmet Menu Poster',
    kind: 'Poster',
    filters: ['poster', 'menu'],
    ratio: '1024 / 1536',
    alt: 'Vertical Rozzey Cafe gourmet menu poster with flame logo, coffee cup, burgers, pizza, BBQ and drinks.',
    description:
      'A portrait poster version of the menu built for counter display and social sharing. Photographic food plates sit beside the price columns so the item and the number are read together.',
  },
  {
    slug: 'rozzey-trifold-menu',
    group: 'rozzey',
    client: 'Rozzey Cafe',
    title: 'Rozzey Cafe — Tri-Fold Menu',
    kind: 'Print collateral',
    filters: ['menu', 'branding'],
    ratio: '1214 / 1295',
    alt: 'Open Rozzey Cafe tri-fold menu spread with cream and deep red panels and latte photography.',
    description:
      'A tri-fold spread where the cover becomes the brand panel once opened. Cream paper stock, oxblood red and gold leaf illustration keep the print piece feeling warm rather than corporate.',
  },
  {
    slug: 'rozzey-flame-logo',
    group: 'rozzey',
    client: 'Rozzey Cafe',
    title: 'Rozzey Cafe — Flame Mark',
    kind: 'Logo',
    filters: ['identity', 'branding'],
    ratio: '1536 / 1024',
    alt: 'Rozzey Cafe flame logo: red gradient flame flowing out of a coffee cup above the script wordmark.',
    description:
      'The primary mark: a flame that resolves into the body of a coffee cup. Red-to-amber gradient for the symbol, a high-contrast script for the wordmark, delivered on a clean white field for print and signage.',
  },
  {
    slug: 'rozzey-takeout-bag',
    group: 'rozzey',
    client: 'Rozzey Cafe',
    title: 'Rozzey Cafe — Branded Takeout Bag',
    kind: 'Packaging',
    filters: ['packaging', 'branding'],
    ratio: '1230 / 1278',
    alt: 'Cream and red Rozzey Cafe takeout paper bag with gold leaf illustration, flame logo and contact details.',
    description:
      'Paper bag artwork carrying the mark, the tagline and the address block. Gold botanical illustration on cream keeps the packaging from reading as fast food.',
  },

  // ── FLAMES ON ──────────────────────────────────────────────────────────────
  {
    slug: 'flameson-identity',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Brand Identity System',
    kind: 'Brand system',
    filters: ['branding', 'identity'],
    ratio: '1376 / 768',
    alt: 'Flames On identity board showing logo lockup, colour swatches, display typeface and packaging mockups.',
    description:
      'One board that documents the whole system: the roundel lockup, the four-colour palette (deep charcoal, warm ivory, burnt orange, dark crimson), the display typeface and the applications it has to survive.',
  },
  {
    slug: 'flameson-logo',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Gold Roundel Logo',
    kind: 'Logo',
    filters: ['identity'],
    ratio: '1254 / 1254',
    alt: 'Flames On gold logo: layered gold and red flame forming a coffee cup inside a gold circle.',
    description:
      'The primary lockup at full size. Two-tone flame with a gold cup silhouette inside a thin circle, wordmark set in a serif with a hand script for "Café" and a coffee-bean full stop.',
  },
  {
    slug: 'flameson-gold-sign',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Acrylic Sign Study',
    kind: 'Signage',
    filters: ['identity', 'poster'],
    ratio: '1376 / 768',
    alt: 'Gold flame logo and Flames On wordmark mounted on a clear acrylic plaque with steel standoffs.',
    description:
      'How the mark behaves in three dimensions: brushed gold on clear acrylic, standing off a charcoal wall. Used as the reference for the physical signage and the on-screen materials in this section.',
  },
  {
    slug: 'flameson-business-card',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Business Cards',
    kind: 'Print collateral',
    filters: ['branding', 'identity'],
    ratio: '1536 / 1024',
    alt: 'Front and back of a Flames On business card in deep red and gold on a marble surface.',
    description:
      'Front and reverse of the card. The reverse carries the contact block with a phone number and location, set against the same gold swirl that runs through the stationery.',
  },
  {
    slug: 'flameson-packaging',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Packaging Collection',
    kind: 'Packaging',
    filters: ['packaging'],
    ratio: '1536 / 1024',
    alt: 'Flames On packaging set: carry bag, paper cup, fries carton, burger box and dessert box.',
    description:
      'The takeaway range designed together so nothing looks borrowed: bag, cup, fries carton, burger box and a windowed dessert box sharing one crimson-and-gold language.',
  },
  {
    slug: 'flameson-packaging-set',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Packaging Systems',
    kind: 'Packaging',
    filters: ['packaging', 'branding'],
    ratio: '1254 / 1254',
    alt: 'Flames On packaging spread showing burger boxes, pizza box, paper cups, tissue box, bags and stickers.',
    description:
      'A wider sheet of the same system — including the pizza box, tissue box, sticker sheet and delivery bag — showing the logo holding up across very different substrates.',
  },
  {
    slug: 'flameson-menu',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Category Menu',
    kind: 'Menu design',
    filters: ['menu', 'social'],
    ratio: '1224 / 1285',
    alt: 'Flames On category menu with gold and red dishes for BBQ, fast food, chai, desserts, beverages and deals.',
    description:
      'A menu that leads with appetite rather than price lists. Six pill-shaped categories, each with its own food photograph, over a dark crimson ground.',
  },
  {
    slug: 'flameson-menu-poster',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Menu Poster',
    kind: 'Poster',
    filters: ['poster', 'menu'],
    ratio: '1024 / 1536',
    alt: 'Vertical Flames On menu poster with gold logo, coffee cup, burger and fries at the top.',
    description:
      'Portrait menu poster for digital screens and wall placement. Product photography at the top, category navigation beneath, tagline closing the composition.',
  },
  {
    slug: 'flameson-signboard',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Outdoor Signboard',
    kind: 'Signage',
    filters: ['poster', 'branding'],
    ratio: '1452 / 1083',
    alt: 'Orange illuminated Flames On shop signboard with blue wordmark and a round hanging logo sign.',
    description:
      'An outdoor application study: a fired-orange lightbox with the roundel carried onto a hanging blade sign. Treated as an alternative expression rather than the core palette.',
  },
  {
    slug: 'flameson-luxury',
    group: 'flameson',
    client: 'Flames On',
    title: 'Flames On — Loyalty & Feedback Cards',
    kind: 'Print collateral',
    filters: ['branding'],
    ratio: '1536 / 1024',
    alt: 'Flames On loyalty card, discount card, feedback card, table reserved tent card and QR menu stand.',
    description:
      'The customer-facing extras: a ten-stamp loyalty card, a discount card, a feedback card, a reserved tent card and a QR menu stand — all built from the same crimson and gold template.',
  },

  // ── SOCIAL / MOTIVATIONAL ──────────────────────────────────────────────────
  {
    slug: 'sky-not-the-limit',
    group: 'social',
    client: null,
    title: 'The Sky Is Not The Limit',
    kind: 'Motivational graphic',
    filters: ['social', 'poster'],
    ratio: '1312 / 1199',
    alt: 'Bright motivational graphic reading The Sky Is Not The Limit with golden type, crown, butterflies and signposts.',
    description:
      'A motivational post built on layered signage: painted wooden arrows for the small affirmations, embossed gold lettering for the headline, and a lit doorway at the far right to carry the eye out of frame.',
  },
];

/** Grouped so the client-projects section and per-project markup share one source. */
export const groups = [
  {
    slug: 'rozzey-cafe',
    name: 'Rozzey Cafe',
    industry: 'Cafe & Restaurant',
    scope: ['Social media marketing', 'Software development'],
    summary:
      'A cafe brand in Sargodha. I handled the social media marketing and built the software side of the project, working across the menu system, the printed collateral and the posts that keep the feed consistent.',
    tone: 'rozzey',
  },
  {
    slug: 'flames-on',
    name: 'Flames On',
    industry: 'Cafe & Brand Identity',
    scope: ['Brand identity', 'Packaging', 'Print collateral'],
    summary:
      'A full identity build: the mark, palette and type, then every application that follows — menus, packaging, cards and signage. The challenge was keeping a warm food brand feeling expensive without losing its appetite appeal.',
    tone: 'flameson',
  },
  {
    slug: 'future-shine-school',
    name: 'Future Shine School',
    industry: 'Education',
    scope: ['Social media marketing', 'Software development'],
    summary:
      'A school engagement covering social media marketing and software development. Design assets for this project have not been supplied for publication yet, so only the confirmed scope is documented here.',
    tone: 'school',
    hasArtwork: false,
  },
  {
    slug: 'lerrey',
    name: 'Lerrey',
    industry: 'Brand',
    scope: ['Social media marketing', 'Software development'],
    summary:
      'A brand engagement covering social media marketing and software development. Artwork for this project has not been supplied for publication yet, so the confirmed scope is recorded here for completeness.',
    tone: 'lerrey',
    hasArtwork: false,
  },
];

export const piecesFor = (groupSlug) => {
  const group = groups.find((g) => g.slug === groupSlug);
  if (!group) return [];
  const key = group.tone;
  return pieces.filter((p) => p.group === key);
};
