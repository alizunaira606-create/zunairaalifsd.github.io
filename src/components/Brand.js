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

  // Any plain <img data-brand-img> gets the same asset, for contexts that need
  // a real image element (print, email, structured-data thumbnails).
  Array.from(document.querySelectorAll('[data-brand-img]')).forEach((img) => {
    img.src = `${import.meta.env.BASE_URL}brand/mark.svg`;
  });

  return { plates: plates.length };
}
