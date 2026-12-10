/**
 * The single source of truth for everything the assistant may say about
 * services, offers and client work.
 *
 * HARD RULE: no price, discount, delivery time, guarantee or result is invented
 * here. Where a value was never supplied, it is `null` and the UI renders
 * "Price on request" plus a WhatsApp route. Updating an offer later is a data
 * edit in this file only — no engine changes.
 */

import { profile, whatsappLink } from '../data/profile.js';
import { groups } from '../data/projects.js';

export { profile, whatsappLink };

/** Shown wherever a field has no verified value. */
export const PRICE_UNKNOWN = 'Price on request';
export const DETAILS_UNKNOWN =
  'For complete details and a custom quotation, contact Zunaira directly on WhatsApp.';

/**
 * Service catalogue.
 *
 * `price` and `turnaround` are intentionally null for every entry — Zunaira has
 * not supplied published rates or guaranteed delivery windows, and inventing
 * them would mislead customers. Setting a value here makes it appear
 * everywhere in the chatbot and in the WhatsApp message automatically.
 */
export const catalogue = [
  {
    id: 'social-media',
    group: 'design',
    name: 'Social Media Post Design',
    blurb:
      'Posts that carry a clear message and keep a brand looking consistent across the feed — promotional offers, announcements and everyday content.',
    deliverables: [
      'Instagram & Facebook posts',
      'Promotional creatives',
      'Offer and event posts',
      'Consistent post templates',
    ],
    suitedTo: 'Cafés, schools, small brands and personal brands posting regularly.',
    examples: 'Rozzey Cafe posts and menu creatives',
    price: null,
    turnaround: null,
    icon: 'grid',
    // Questions asked in the enquiry flow, in order.
    questions: [
      { key: 'platforms', label: 'Which platforms?', hint: 'e.g. Instagram, Facebook, both' },
      { key: 'quantity', label: 'How many posts?', hint: 'e.g. 12 posts a month' },
      { key: 'style', label: 'Preferred style?', hint: 'e.g. bold, minimal, festive' },
      { key: 'assets', label: 'Any brand assets ready?', hint: 'logo, colours, product photos' },
    ],
    waTopic: 'social media post design',
  },
  {
    id: 'smm',
    group: 'marketing',
    name: 'Social Media Marketing',
    blurb:
      'Planning and running social media content for a business — deciding what gets posted, in what style, on which platform.',
    deliverables: [
      'Content planning',
      'Post design and scheduling plan',
      'Platform formatting',
      'Campaign creatives',
    ],
    suitedTo: 'Businesses that need a consistent presence rather than one-off posts.',
    examples: 'Future Shine School, Lerrey and Rozzey Cafe engagements',
    price: null,
    turnaround: null,
    icon: 'sparkle',
    questions: [
      { key: 'platforms', label: 'Which platforms?', hint: 'Instagram, Facebook, both' },
      { key: 'audience', label: 'Who is the audience?', hint: 'e.g. parents, students, local diners' },
      { key: 'objective', label: 'Main objective?', hint: 'awareness, enquiries, orders, engagement' },
      { key: 'scope', label: 'Management scope?', hint: 'design only, or planning + posting plan' },
    ],
    waTopic: 'social media marketing',
  },
  {
    id: 'graphic',
    group: 'design',
    name: 'Graphic Design',
    blurb:
      'Logos, menus, posters, banners and print-ready collateral designed to work both on screen and in the real world.',
    deliverables: ['Logo design', 'Posters and flyers', 'Banners', 'Menus and print collateral'],
    suitedTo: 'Anyone who needs a piece of design that has to work in print as well as on screen.',
    examples: 'Flames On menus, packaging and signage',
    price: null,
    turnaround: null,
    icon: 'pen',
    questions: [
      { key: 'designType', label: 'What type of design?', hint: 'logo, poster, flyer, banner, menu' },
      { key: 'dimensions', label: 'Size or dimensions?', hint: 'e.g. A4, 1080×1080, 6ft banner' },
      { key: 'assets', label: 'Brand assets available?', hint: 'logo, colours, fonts, photos' },
      { key: 'quantity', label: 'How many pieces?', hint: 'e.g. 1 poster, 3 banner sizes' },
    ],
    waTopic: 'graphic design',
  },
  {
    id: 'logo',
    group: 'design',
    name: 'Logo & Brand Identity',
    blurb:
      'A mark plus a system: logo, colour, type and the applications that carry the identity across print, packaging and social.',
    deliverables: [
      'Primary logo and variations',
      'Colour palette and typography',
      'Business cards and stationery',
      'Packaging and campaign applications',
    ],
    suitedTo: 'New businesses, rebrands, or a brand whose visuals no longer match its quality.',
    examples: 'Flames On identity system; Rozzey Cafe flame mark',
    price: null,
    turnaround: null,
    icon: 'flame',
    questions: [
      { key: 'businessName', label: 'Business name?', hint: 'the name to appear on the mark' },
      { key: 'industry', label: 'What industry?', hint: 'café, school, retail, services' },
      { key: 'style', label: 'Preferred style?', hint: 'minimal, classic, bold, luxury' },
      { key: 'scope', label: 'Scope needed?', hint: 'logo only, or full identity + applications' },
    ],
    waTopic: 'logo and brand identity design',
  },
  {
    id: 'thumbnails',
    group: 'design',
    name: 'YouTube Thumbnails & Reels Covers',
    blurb:
      'Thumbnails and reel covers that stay legible at small sizes, with composition and contrast that earn the click from the subject alone.',
    deliverables: ['YouTube thumbnails', 'Reels covers', 'Channel art', 'Video cover frames'],
    suitedTo: 'YouTubers, creators and brands publishing video regularly.',
    examples: 'Cover and thumbnail layouts from the Flames On menu system',
    price: null,
    turnaround: null,
    icon: 'play',
    questions: [
      { key: 'platform', label: 'Which platform?', hint: 'YouTube, Instagram Reels, both' },
      { key: 'quantity', label: 'How many covers?', hint: 'e.g. 5 thumbnails' },
      { key: 'style', label: 'Preferred style?', hint: 'bold text, face-led, minimal' },
      { key: 'topic', label: 'What are the videos about?', hint: 'topic or channel niche' },
    ],
    waTopic: 'YouTube thumbnails and reels covers',
  },
  {
    id: 'video',
    group: 'video',
    name: 'Video Editing',
    blurb:
      'Editing that respects pacing: clean cuts, sensible transitions and a finished sequence that holds attention from the first frame.',
    deliverables: [
      'Promotional videos',
      'Brand and product videos',
      'Event highlights',
      'Social media videos',
    ],
    suitedTo: 'Businesses with footage that needs shaping into something watchable.',
    examples: 'Video work is being added to the portfolio as files are supplied',
    price: null,
    turnaround: null,
    icon: 'film',
    questions: [
      { key: 'footage', label: 'Do you already have raw footage?', hint: 'yes / no / partial' },
      { key: 'duration', label: 'Target duration?', hint: 'e.g. 30 seconds, 2 minutes' },
      { key: 'format', label: 'Output format?', hint: '16:9 landscape, 9:16 vertical, both' },
      { key: 'style', label: 'Editing style?', hint: 'clean, fast-paced, cinematic' },
      { key: 'quantity', label: 'How many videos?', hint: 'e.g. 1 promo + 3 reels' },
    ],
    waTopic: 'video editing',
  },
  {
    id: 'reels',
    group: 'video',
    name: 'Reels & Short-Form Editing',
    blurb:
      'Vertical-first edits built for how people actually watch short video — strong opening frames, readable captions and steady rhythm.',
    deliverables: ['Instagram Reels', 'Facebook Reels', 'YouTube Shorts', 'Product showcases'],
    suitedTo: 'Brands wanting short vertical content for Reels, Shorts and TikTok-style feeds.',
    examples: 'Vertical cut concepts built from the Rozzey Cafe menu artwork',
    price: null,
    turnaround: null,
    icon: 'reel',
    questions: [
      { key: 'footage', label: 'Raw footage available?', hint: 'yes / no / partial' },
      { key: 'platforms', label: 'Where will it be posted?', hint: 'Instagram, Facebook, YouTube Shorts' },
      { key: 'captions', label: 'Need on-screen captions?', hint: 'yes / no' },
      { key: 'quantity', label: 'How many reels?', hint: 'e.g. 4 reels' },
    ],
    waTopic: 'reels and short-form editing',
  },
  {
    id: 'software',
    group: 'tech',
    name: 'Software Development',
    blurb:
      'Building the software side of a project — delivered alongside social media marketing for Future Shine School, Lerrey and Rozzey Cafe.',
    deliverables: ['Custom software builds', 'Website development', 'Project-specific tooling'],
    suitedTo: 'Businesses that need a working tool or site, not only design assets.',
    examples: 'Software development delivered for Future Shine School, Lerrey and Rozzey Cafe',
    price: null,
    turnaround: null,
    icon: 'layers',
    questions: [
      { key: 'functionality', label: 'What should it do?', hint: 'core features in plain words' },
      { key: 'modules', label: 'Which pages or modules?', hint: 'e.g. login, gallery, booking, admin' },
      { key: 'tech', label: 'Any technical requirements?', hint: 'existing stack, integrations' },
      { key: 'hosting', label: 'Hosting needed?', hint: 'domain or hosting already arranged?' },
    ],
    waTopic: 'software development',
  },
  {
    id: 'data',
    group: 'tech',
    name: 'Data Entry & Analysis',
    blurb:
      'Data entry, cleaning and statistical analysis — turning messy input into something you can actually read and act on.',
    deliverables: ['Data entry', 'Data cleaning', 'Statistical analysis', 'Summary reporting'],
    suitedTo: 'Anyone sitting on a spreadsheet that needs structuring before it is useful.',
    examples: 'Data entry and statistical analysis listed among Zunaira\u2019s services',
    price: null,
    turnaround: null,
    icon: 'grid',
    questions: [
      { key: 'format', label: 'What format is the data in?', hint: 'Excel, CSV, PDF, paper' },
      { key: 'volume', label: 'How much data?', hint: 'e.g. 500 rows, 12 files' },
      { key: 'cleaning', label: 'Cleaning required?', hint: 'duplicates, formatting, missing values' },
      { key: 'output', label: 'Expected output?', hint: 'clean sheet, charts, summary report' },
    ],
    waTopic: 'data entry and analysis',
  },
  {
    id: 'supply-chain',
    group: 'tech',
    name: 'Supply Chain Management',
    blurb:
      'Supply chain management support — applying structure to how goods, suppliers and records move.',
    deliverables: ['Supply chain management support', 'Record and process structuring'],
    suitedTo: 'Small operations that need their supplier and stock records organised.',
    examples: 'Listed among Zunaira\u2019s professional services',
    price: null,
    turnaround: null,
    icon: 'group',
    questions: [
      { key: 'scope', label: 'What does the project involve?', hint: 'supplier records, inventory, process' },
      { key: 'volume', label: 'Rough scale?', hint: 'number of suppliers or items' },
      { key: 'output', label: 'What should the outcome be?', hint: 'clean records, a process, a report' },
    ],
    waTopic: 'supply chain management',
  },
  {
    id: 'print',
    group: 'design',
    name: 'Print Collateral & Branding',
    blurb:
      'Business cards, flyers, banners, posters and menus — designed knowing they have to be printed, not just posted.',
    deliverables: ['Business cards', 'Flyers and posters', 'Banners', 'Menus and print collateral'],
    suitedTo: 'Businesses needing physical material that matches their digital presence.',
    examples: 'Rozzey Cafe tri-fold menu, takeout bag; Flames On business cards',
    price: null,
    turnaround: null,
    icon: 'layers',
    questions: [
      { key: 'designType', label: 'Which print piece?', hint: 'card, flyer, banner, poster, menu' },
      { key: 'dimensions', label: 'Size or dimensions?', hint: 'e.g. 3.5×2 in card, A2 poster' },
      { key: 'quantity', label: 'How many pieces?', hint: 'e.g. 2 card designs' },
      { key: 'assets', label: 'Logo and brand files ready?', hint: 'yes / no' },
    ],
    waTopic: 'print design and branding',
  },
];

export const catalogueById = Object.fromEntries(catalogue.map((s) => [s.id, s]));

/**
 * Offers. No promotional discount or package price has been supplied, so every
 * entry states "Price on request" rather than a fabricated number.
 */
export const offers = [
  {
    id: 'starter-social',
    title: 'Social Media Starter',
    summary:
      'A first set of on-brand social posts plus a reusable template so the feed stops looking improvised.',
    includes: [
      'Social post designs for Instagram & Facebook',
      'Reusable post template',
      'Brand-consistent colours and type',
    ],
    price: null,
    serviceId: 'social-media',
  },
  {
    id: 'identity',
    title: 'Brand Identity Package',
    summary:
      'Logo, palette, type and the applications — the same shape of work delivered for Flames On.',
    includes: [
      'Primary logo and variations',
      'Colour palette and typography',
      'Business card design',
      'Social profile and post styling',
    ],
    price: null,
    serviceId: 'logo',
  },
  {
    id: 'menu-print',
    title: 'Menu & Print Set',
    summary:
      'Menus, posters and takeaway collateral designed as one system rather than separate pieces.',
    includes: [
      'Menu design (print-ready)',
      'Matching poster or banner',
      'Takeaway or packaging artwork',
    ],
    price: null,
    serviceId: 'print',
  },
  {
    id: 'reels-pack',
    title: 'Reels Editing Pack',
    summary:
      'Short vertical edits with pacing, captions and covers handled together.',
    includes: ['Multiple vertical edits', 'On-screen captions', 'Reels cover designs'],
    price: null,
    serviceId: 'reels',
  },
  {
    id: 'growth',
    title: 'Social Media Marketing',
    summary:
      'Ongoing content planning and design for a business that wants a consistent presence.',
    includes: ['Content planning', 'Monthly post design', 'Campaign creatives'],
    price: null,
    serviceId: 'smm',
  },
  {
    id: 'tech-build',
    title: 'Software Build',
    summary:
      'The software side of a project, delivered the way it was for the school, brand and café engagements.',
    includes: ['Requirement discussion', 'Custom build', 'Handover of the working project'],
    price: null,
    serviceId: 'software',
  },
];

/** Verified client engagements — sourced from the portfolio's own data. */
export const clients = groups.map((g) => ({
  slug: g.slug,
  name: g.name,
  industry: g.industry,
  scope: g.scope,
  summary: g.summary,
  hasArtwork: g.hasArtwork !== false,
  url: `work/${g.slug}/`,
}));

/** Service categories used by the browse UI. */
export const categories = [
  { id: 'all', label: 'All Services' },
  { id: 'design', label: 'Graphic Design' },
  { id: 'marketing', label: 'Social Media Marketing' },
  { id: 'video', label: 'Video Editing' },
  { id: 'tech', label: 'Software & Data' },
];

/** Build a WhatsApp deep link with a prepared message. */
export const wa = (message) => whatsappLink(message);

/** Standard prepared messages (single source, reused by buttons and the engine). */
export const waTemplates = {
  general:
    "Hello Zunaira, I'm contacting you from the chatbot on your portfolio website. I'd like to know more about your services.",
  quote:
    "Hello Zunaira, I'd like to request a custom quotation. I'm contacting you from the chatbot on your portfolio website. Here is what I need:",
  hire:
    "Hello Zunaira, I'd like to hire you / collaborate on a project. I found you through your portfolio website and would like to discuss the details.",
  order:
    "Hello Zunaira, I've prepared an order through the chatbot on your portfolio website and would like your confirmation.",
  unsupported:
    "Hello Zunaira, I asked the chatbot on your portfolio website a question it could not answer. Could you help me with this?",
};

export const serviceWa = (serviceId) => {
  const service = catalogueById[serviceId];
  const topic = service?.waTopic ?? 'your services';
  return wa(`Hello Zunaira, I'm contacting you from the chatbot on your portfolio website about ${topic}. Could you share the details and a quotation?`);
};

export const offerWa = (offerId) => {
  const offer = offers.find((o) => o.id === offerId);
  const name = offer?.title ?? 'one of your offers';
  return wa(`Hello Zunaira, I'm interested in the "${name}" offer I saw in the chatbot on your portfolio website. Could you share the details and pricing?`);
};
