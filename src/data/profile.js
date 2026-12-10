/**
 * Single source of truth for personal details, contact channels and copy.
 * Everything here is supplied by Zunaira Ali. Nothing is invented — where a
 * fact is unknown the value is left null and the UI simply omits it.
 */

export const profile = {
  name: 'Zunaira Ali',
  alias: 'Zeeten',
  initials: 'ZA',
  tagline: 'Designing ideas into reality',
  role: 'Social Media Content Creator · Graphic Designer · Video Editor',
  roleShort: 'Social Media | Software | Design | Video',
  headline: 'Turning Ideas Into Visual Stories.',
  intro:
    'I create thoughtful social media designs, engaging videos and creative visual content that helps businesses present their ideas with confidence.',
  location: 'Faisalabad / Sargodha, Pakistan',
  availability: 'Open for new creative projects',
  email: 'alizunaira606@gmail.com',
  phoneDisplay: '0329 1137241',
  phoneIntl: '923291137241',
  siteUrl: 'https://alizunaira606-create.github.io/',
  repoUrl: 'https://github.com/alizunaira606-create/zunairaalifsd.github.io',
  // Social profiles that exist. Instagram/Facebook handles were not supplied,
  // so those links are intentionally absent rather than guessed.
  social: [],
};

export const whatsappLink = (message) =>
  `https://wa.me/${profile.phoneIntl}?text=${encodeURIComponent(message)}`;

export const defaultWhatsAppMessage =
  "Hello Zunaira, I visited your portfolio and would like to discuss a creative project. Please share more information about your services.";

export const mailtoLink = (subject, body) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Service list used by the services section and the contact form. */
export const services = [
  {
    id: 'social-media',
    number: '01',
    title: 'Social Media Post Design',
    short: 'Social Media Posts',
    body:
      'Posts that carry a clear message and keep a brand looking consistent across the feed — from promotional offers to announcements and everyday content.',
    deliverables: ['Instagram & Facebook posts', 'Promotional creatives', 'Offer and event posts', 'Consistent templates'],
    icon: 'grid',
    work: '#work',
    filter: 'social',
  },
  {
    id: 'video',
    number: '02',
    title: 'Video Editing',
    short: 'Video Editing',
    body:
      'Editing that respects pacing: clean cuts, sensible transitions and a finished sequence that holds attention from the first frame.',
    deliverables: ['Promotional videos', 'Brand and product videos', 'Event highlights', 'Social media videos'],
    icon: 'film',
    work: '#videos',
  },
  {
    id: 'reels',
    number: '03',
    title: 'Reels & Short Videos',
    short: 'Reels & Shorts',
    body:
      'Vertical-first edits built for how people actually watch short video — strong opening frames, readable captions and steady rhythm.',
    deliverables: ['Instagram Reels', 'Facebook Reels', 'YouTube Shorts', 'Product showcases'],
    icon: 'reel',
    work: '#videos',
  },
  {
    id: 'graphic',
    number: '04',
    title: 'Graphic Design',
    short: 'Graphic Design',
    body:
      'Logos, menus, posters, banners and print-ready collateral designed to work both on screen and in the real world.',
    deliverables: ['Logo design', 'Posters and flyers', 'Banners', 'Menus and print collateral'],
    icon: 'pen',
    work: '#gallery',
  },
  {
    id: 'thumbnails',
    number: '05',
    title: 'YouTube Thumbnails & Covers',
    short: 'Thumbnails & Covers',
    body:
      'Thumbnails and reel covers that stay legible at small sizes, with composition and contrast that earn the click from the subject alone.',
    deliverables: ['YouTube thumbnails', 'Reels covers', 'Channel art', 'Video cover frames'],
    icon: 'play',
    work: '#gallery',
  },
  {
    id: 'branding',
    number: '06',
    title: 'Branding & Promotional Design',
    short: 'Branding',
    body:
      'A visual identity that carries through every touchpoint — from the logo and colour system to packaging, cards and campaign graphics.',
    deliverables: ['Visual identity', 'Packaging & merchandise', 'Business cards', 'Campaign graphics'],
    icon: 'flame',
    work: '#clients',
  },
];

/** Skill groups — only what has been supplied. No percentage bars, no invented tools. */
export const skillGroups = [
  {
    title: 'Design',
    items: ['Logo Design', 'Social Media Posts', 'Reels Covers', 'YouTube Thumbnails', 'Business Cards', 'Flyers', 'Banners', 'Posters', 'Complete Branding'],
  },
  {
    title: 'Video & Motion',
    items: ['Video Editing', 'Reels Editing', 'Short-Form Content', 'Promotional Videos', 'Captions & Subtitles', 'Pacing & Storytelling'],
  },
  {
    title: 'Social Media',
    items: ['Social Media Marketing', 'Content Planning', 'Digital Content Creation', 'Platform Formatting'],
  },
  {
    title: 'Beyond Design',
    items: ['Software Development', 'Supply Chain Management', 'Data Entry', 'Statistical Analysis'],
  },
];

export const process = [
  {
    number: '01',
    title: 'Understand',
    body: "First the brief. What the business does, who it speaks to, which platform it lives on and what the content needs to achieve.",
  },
  {
    number: '02',
    title: 'Imagine',
    body: 'Then the direction — colours, type, composition and a visual language that suits the brand rather than a template.',
  },
  {
    number: '03',
    title: 'Create',
    body: 'Designing the graphics, editing the video, building the layouts and refining the details until the piece holds together.',
  },
  {
    number: '04',
    title: 'Deliver',
    body: 'Final review, agreed revisions, and the files prepared in the right sizes and formats for where they will be used.',
  },
];
