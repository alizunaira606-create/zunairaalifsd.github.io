/**
 * Places the master mark wherever the brand appears in the built page.
 *
 * Kept in one module so the header, footer and any future surface cannot drift
 * apart: they all render the same geometry from `brandmark.js`, only sized
 * differently.
 */
import { markSvg } from './brandmark.js';

export function mountBrand() {
  // Header and footer plates currently hold an empty span with data-brand-mark.
  const plates = Array.from(document.querySelectorAll('[data-brand-mark]'));
  plates.forEach((plate, index) => {
    // The mark is decorative here: the surrounding link already has an
    // accessible name, so repeating it would be noise for screen readers.
    plate.innerHTML = markSvg({ id: `plate-${index}`, mono: false });
  });

  // N.B. No <img> is written for the mark. A root-absolute URL in markup is what
  // broke this site when Pages served it from a sub-path; the mark is inline SVG
  // here, and the standalone file is only referenced from structured data.

  return { plates: plates.length };
}
