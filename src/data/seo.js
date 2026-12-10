/**
 * Search vocabulary.
 *
 * Nothing here is invented: every term below is a real service, discipline,
 * tool, client or place that already appears in the portfolio. The point is not
 * to keyword-stuff a page — it is to make sure the words people actually type
 * ("Zunaira Ali FSD", "menu designer Faisalabad", "reels editor Pakistan") appear
 * in the places search engines read: the title, the description, structured
 * data and one plainly-written block of real text.
 *
 * Kept in one file so the JSON-LD, the meta tags and the visible copy cannot
 * drift apart.
 */

/** The studio's own one-line positioning, as written in the README. */
export const positioning =
  'Creative Vision. Digital Craft. Meaningful Experiences.';

/** Core services, in the order they are offered. */
export const serviceKeywords = [
  'Social Media Marketing',
  'Graphic Design',
  'Video Editing',
  'Content Creation',
  'Software Development',
  'Brand Identity Design',
  'Logo Design',
  'Menu Design',
  'Packaging Design',
  'YouTube Thumbnail Design',
  'Instagram Reels Editing',
  'Social Media Post Design',
  'Print Design',
];

/** Places she works from and for. */
export const placeKeywords = [
  'Faisalabad',
  'FSD',
  'Sargodha',
  'Punjab',
  'Pakistan',
];

/**
 * Names people might search for her by. "Zunaira Ali FSD" is the form the
 * client asked to rank for; the rest are natural variants of the same query.
 */
export const identityKeywords = [
  'Zunaira Ali',
  'Zunaira Ali FSD',
  'Zunaira Ali Faisalabad',
  'Zunaira Ali Pakistan',
  'Zeeten',
  'Zeeten Design Studio',
  'Zunaira Ali portfolio',
  'Zunaira Ali graphic designer',
  'Zunaira Ali video editor',
  'Zunaira Ali social media content creator',
];

/** Tools and disciplines, for `knowsAbout`. */
export const skillsKeywords = [
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Adobe Premiere Pro',
  'Adobe After Effects',
  'Canva',
  'Figma',
  'Social media marketing',
  'Brand strategy',
  'Typography',
  'Layout and print production',
  'Short-form vertical video',
  'Data entry and analysis',
];

/** Clients, for `subjectOf` / mentions and for the visible copy. */
export const clientKeywords = [
  'Rozzey Cafe',
  'Flames On',
  'Future Shine School',
  'Lerrey',
];

/** Every keyword, de-duplicated, for the `<meta name="keywords">` list. */
export const allKeywords = [
  ...new Set([
    ...identityKeywords,
    ...serviceKeywords,
    ...placeKeywords,
    ...clientKeywords,
  ]),
];
