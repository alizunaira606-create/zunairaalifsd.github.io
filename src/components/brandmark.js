/**
 * The one mark.
 *
 * Geometry lives here and nowhere else: the loader, the header, the footer, the
 * identity block and the favicon all draw from this same source, so the brand
 * cannot drift between surfaces. Gradient ids are namespaced per instance
 * because SVG ids are document-global — two copies with the same id would make
 * the second one inherit the first one's gradient by accident.
 *
 * public/brand/mark.svg is generated *from* this file by `npm run brand`, which
 * also writes the favicon and the touch icon. Edit here, then run it.
 */

export const MARK_VIEWBOX = '0 0 64 64';

/**
 * @param {object} opts
 * @param {string} [opts.id]     unique suffix for the gradient ids
 * @param {number} [opts.size]   rendered size in px (omit for fluid)
 * @param {boolean} [opts.mono]  single-colour version for tight spaces
 * @param {string} [opts.title]  accessible name; omit for decorative use
 */
export function markSvg({ id = 'a', size = null, mono = false, title = '' } = {}) {
  const orbit = `za-orbit-${id}`;
  const core = `za-core-${id}`;
  const dim = size ? ` width="${size}" height="${size}"` : '';
  const a11y = title
    ? `role="img" aria-label="${title}"`
    : 'aria-hidden="true" focusable="false"';

  const stroke = (v) => (mono ? 'currentColor' : `url(#${v})`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"${dim} ${a11y}>
  <defs>
    <linearGradient id="${orbit}" x1="6" y1="58" x2="58" y2="6" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#52E5D0"/>
      <stop offset="0.36" stop-color="#48C9E8"/>
      <stop offset="0.7" stop-color="#548BFF"/>
      <stop offset="1" stop-color="#9675FF"/>
    </linearGradient>
    <linearGradient id="${core}" x1="22" y1="42" x2="42" y2="22" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#52E5D0"/>
      <stop offset="0.5" stop-color="#548BFF"/>
      <stop offset="1" stop-color="#B27CFF"/>
    </linearGradient>
  </defs>

  <g fill="none" stroke="${stroke(orbit)}" stroke-linecap="round">
    <path d="M32 3.6a28.4 28.4 0 0 1 26.6 19.1" stroke-width="2.6" stroke-opacity="0.92"/>
    <path d="M56.5 28.3a24.5 24.5 0 0 1-35.4 26.4" stroke-width="1.5" stroke-opacity="0.5"/>
    <path d="M18.6 52.2A19.5 19.5 0 0 1 12.1 19.7" stroke-width="1.1" stroke-opacity="0.32"/>
  </g>

  <circle cx="58.2" cy="23.4" r="2.8" fill="${mono ? 'currentColor' : '#52E5D0'}"/>
  <circle cx="21.6" cy="54.4" r="2.1" fill="${mono ? 'currentColor' : '#9675FF'}"/>
  <circle cx="12.4" cy="20.8" r="1.5" fill="${mono ? 'currentColor' : '#48C9E8'}" fill-opacity="0.8"/>

  <path d="M32 13.8c9 3.4 14.8 9.9 14.8 18.2S41 46.8 32 50.2c-9-3.4-14.8-9.9-14.8-18.2S23 17.2 32 13.8Z"
        fill="none" stroke="${stroke(core)}" stroke-width="1.9" stroke-opacity="0.85"/>
  <path d="M32 20.4c5.6 2.3 9.2 6.6 9.2 11.6s-3.6 9.3-9.2 11.6c-5.6-2.3-9.2-6.6-9.2-11.6s3.6-9.3 9.2-11.6Z"
        fill="${mono ? 'currentColor' : `url(#${core})`}" fill-opacity="0.16"/>

  <path d="M25.2 40.6 38.8 23.4" stroke="${stroke(core)}" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="32" cy="32" r="1.9" fill="${mono ? 'currentColor' : '#F3FAFC'}" fill-opacity="0.95"/>
</svg>`;
}

/** A lockup: mark + wordmark, used in the header and footer. */
export function lockupHtml({ id = 'h', size = 34, name = 'Zunaira Ali', sub = 'SOCIAL · DESIGN · VIDEO' } = {}) {
  return `<span class="lockup">
    <span class="lockup__mark">${markSvg({ id, size, title: `${name} logo` })}</span>
    <span class="lockup__text">
      <span class="lockup__name">${name}</span>
      <span class="lockup__sub">${sub}</span>
    </span>
  </span>`;
}
