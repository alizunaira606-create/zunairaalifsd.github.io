import { markSvg } from './brandmark.js';
import { platformGlyphs, ORBITS } from './platforms.js';
import { profile } from '../data/profile.js';

/**
 * Cinematic entry screen: a social-media orbit around the real portrait.
 *
 * Structure
 *  - three concentric SVG orbits, each spinning at its own rate and direction
 *  - platform glyphs ride the rings; counter-rotation keeps them upright
 *  - curved light paths run from every icon to the centre, each with a packet
 *    of light travelling along it
 *  - the portrait sits inside the aperture of the master mark
 *
 * Everything is SVG + CSS transforms (no canvas, no WebGL) so the first paint
 * is instant even on a low-end phone. Reduced-motion and no-JS both get a
 * static, complete composition — never a blank screen.
 *
 * The percentage is real: DOM parse, then the above-the-fold image set.
 */

const CENTRE = 100; // orbit coordinate space is 0..200
const RING_DASH = 0.8;

/** Quadratic Bezier point, used to seat light packets on the connectors. */
const quadPoint = (start, ctrl, end, t) => {
  const mt = 1 - t;
  return [
    mt * mt * start[0] + 2 * mt * t * ctrl[0] + t * t * end[0],
    mt * mt * start[1] + 2 * mt * t * ctrl[1] + t * t * end[1],
  ];
};

/**
 * Orbit geometry.
 *
 * Positions are computed in JS and baked into static `translate()` values; the
 * rotation itself is SMIL `<animateTransform>`, which rotates about an explicit
 * (cx, cy) with no CSS transform-origin guesswork. That combination is exactly
 * reproducible in every engine — an earlier CSS-only version had icons orbiting
 * about the wrong point in Chrome.
 *
 * `still` renders the same composition with the animation elements omitted, for
 * `prefers-reduced-motion`.
 */
const ringMarkup = (still = false) => {
  const spin = (dur, dir, cx = 100, cy = 100) =>
    still
      ? ''
      : `<animateTransform attributeName="transform" type="rotate" from="${dir > 0 ? 0 : 0} ${cx} ${cy}" to="${
          dir > 0 ? 360 : -360
        } ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;

  // The glyph counter-rotates about its own centre so it never tips over.
  const counter = (dur, dir) =>
    still
      ? ''
      : `<animateTransform attributeName="transform" type="rotate" from="${dir > 0 ? 360 : 0}" to="${
          dir > 0 ? 0 : 360
        }" dur="${dur}s" repeatCount="indefinite"/>`;

  return ORBITS.map((orbit, ringIndex) => {
    const icons = orbit.items
      .map((key, i) => {
        const glyph = platformGlyphs[key];
        const angleDeg = (360 / orbit.items.length) * i + ringIndex * 26;
        const a = (angleDeg * Math.PI) / 180;
        const x = (CENTRE + Math.cos(a) * orbit.radius).toFixed(2);
        const y = (CENTRE + Math.sin(a) * orbit.radius).toFixed(2);
        const half = orbit.size / 2;
        const g = (orbit.size - 18) / 2;
        return `
          <g transform="translate(${x} ${y})">
            <g>${counter(orbit.speed, orbit.dir)}</g>
            <g>
              <circle class="orb__plate" r="${half}" fill="${glyph.brand}" fill-opacity="0.13" stroke="${glyph.brand}" stroke-opacity="0.5" stroke-width="0.7"/>
              <g transform="translate(${-9} ${-9}) scale(0.75)" fill="${glyph.brand}">
                <path d="${glyph.path}"/>
              </g>
            </g>
          </g>`;
      })
      .join('');

    return `
      <g class="orb__ring" data-ring="${ringIndex}">
        <circle class="orb__track" cx="${CENTRE}" cy="${CENTRE}" r="${orbit.radius}" fill="none"
                stroke="url(#orbitStroke)" stroke-width="0.5" stroke-opacity="0.22"/>
        <g>
          ${spin(orbit.speed * 2.2, orbit.dir)}
          <circle class="orb__comet" cx="${CENTRE}" cy="${CENTRE}" r="${orbit.radius}" fill="none"
                  stroke="url(#orbitStroke)" stroke-width="1.1" stroke-linecap="round"
                  stroke-dasharray="${(orbit.radius * 0.5).toFixed(1)} ${(orbit.radius * 5.8).toFixed(1)}"
                  stroke-opacity="0.9"/>
        </g>
        <g>
          ${spin(orbit.speed, orbit.dir)}
          ${icons}
        </g>
      </g>`;
  }).join('');
};

/** Curved connectors from the centre out to each orbit radius. */
const connectorMarkup = () =>
  ORBITS.flatMap((orbit, ringIndex) =>
    orbit.items.map((key, i) => {
      const angle = ((360 / orbit.items.length) * i + ringIndex * 26) * (Math.PI / 180);
      const start = [CENTRE, CENTRE];
      const end = [CENTRE + Math.cos(angle) * orbit.radius, CENTRE + Math.sin(angle) * orbit.radius];
      // The control point is pulled off-axis, so paths are arcs rather than
      // spokes and the centre stays legible.
      const ctrl = [
        CENTRE + Math.cos(angle) * orbit.radius * 0.45 - Math.sin(angle) * 16,
        CENTRE + Math.sin(angle) * orbit.radius * 0.45 + Math.cos(angle) * 16,
      ];
      const delay = (i * 0.55 + ringIndex * 0.8).toFixed(2);
      // Two packets per wire, offset in time, so light appears to travel.
      const packets = [0.55, 0.8]
        .map((t, k) => {
          const [px, py] = quadPoint(start, ctrl, end, t);
          return `<circle class="orb__packet" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.35"
                    fill="${platformGlyphs[key].brand}" style="--d:${delay}s; --k:${k}"/>`;
        })
        .join('');
      return `<path class="orb__wire" d="M${start[0]} ${start[1]} Q${ctrl[0].toFixed(1)} ${ctrl[1].toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}"
                fill="none" stroke="url(#wireStroke)" stroke-width="0.55" stroke-opacity="0.26"/>
              ${packets}`;
    })
  ).join('');

/**
 * The master mark as the outermost satellite: it orbits the portrait on the
 * widest ring, with a live connector back to the centre so the brand reads as
 * part of the same system rather than a sticker in the corner.
 */
const markOrbitMarkup = (still = false) => {
  const radius = 80;
  const spin = still
    ? ''
    : `<animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="42s" repeatCount="indefinite"/>`;
  const counter = still
    ? ''
    : `<animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="42s" repeatCount="indefinite"/>`;

  return `
    <g class="orb__markorbit">
      <!-- the connector: centre out to the seal, drawn with a travelling dash -->
      <g>
        ${spin}
        <line class="orb__markwire" x1="100" y1="100" x2="100" y2="${100 - radius}"
              stroke="url(#wireStroke)" stroke-width="0.6" stroke-opacity="0.4"
              stroke-dasharray="3 5"/>
        <circle class="orb__markpacket" cx="100" cy="74" r="1.4" fill="#52E5D0"/>
      </g>
      <g>
        ${spin}
        <g transform="translate(100 ${100 - radius})">
          <g>${counter}</g>
          <g class="orb__markbadge">
            <!-- badge + mark share one 64-unit coordinate space, so the mark sits
                 optically centred with a consistent 6-unit margin. -->
            <circle r="13.6" fill="#04121c" fill-opacity="0.94"
                    stroke="url(#orbitStroke)" stroke-width="0.7"/>
            <g transform="translate(-11 -11) scale(0.344)">
              <!-- explicit width/height: a nested <svg> without them defaults to
                   the whole 200-unit viewport, which blew the mark up and pushed
                   it off-centre. -->
              ${markSvg({ id: 'orbit', size: 64, mono: false })}
            </g>
          </g>
        </g>
      </g>
    </g>`;
};

export function mountLoader({ onComplete } = {}) {
  const still =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.createElement('div');
  root.className = 'loader';
  root.id = 'site-loader';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Loading the portfolio');

  root.innerHTML = `
    <div class="loader__glow" aria-hidden="true"></div>
    <div class="loader__inner">
      <div class="loader__orbit" aria-hidden="true">
        <svg viewBox="0 0 200 200" class="orb" role="presentation">
          <defs>
            <radialGradient id="orbitVignette" cx="100" cy="100" r="98" gradientUnits="userSpaceOnUse">
              <stop offset="0.45" stop-color="#48C9E8" stop-opacity="0.16"/>
              <stop offset="1" stop-color="#9675FF" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="orbitStroke" x1="20" y1="180" x2="180" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0" stop-color="#52E5D0"/>
              <stop offset="0.45" stop-color="#48C9E8"/>
              <stop offset="0.75" stop-color="#548BFF"/>
              <stop offset="1" stop-color="#C86BE8"/>
            </linearGradient>
            <linearGradient id="wireStroke" x1="100" y1="180" x2="180" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0" stop-color="#B27CFF" stop-opacity="0"/>
              <stop offset="0.5" stop-color="#48C9E8"/>
              <stop offset="1" stop-color="#52E5D0"/>
            </linearGradient>
            <radialGradient id="coreLight" cx="100" cy="100" r="42" gradientUnits="userSpaceOnUse">
              <stop offset="0.55" stop-color="#52E5D0" stop-opacity="0.22"/>
              <stop offset="1" stop-color="#548BFF" stop-opacity="0"/>
            </radialGradient>
            <clipPath id="portraitClip"><circle cx="100" cy="100" r="22.5"/></clipPath>
          </defs>

          <circle cx="100" cy="100" r="98" fill="url(#orbitVignette)"/>
          <circle cx="100" cy="100" r="42" fill="url(#coreLight)"/>

          ${connectorMarkup()}
          ${ringMarkup(still)}
          ${markOrbitMarkup(still)}

          <!-- portrait inside the aperture -->
          <g class="orb__portrait" clip-path="url(#portraitClip)">
            <circle cx="100" cy="100" r="24.6" fill="#04121c" fill-opacity="0.9"/>
            <image href="${import.meta.env.BASE_URL}images/profile/zunaira-square.webp" x="77.5" y="77.5" width="45" height="45"
                   preserveAspectRatio="xMidYMid slice"/>
            <circle cx="100" cy="100" r="22.5" fill="none" stroke="url(#orbitStroke)" stroke-width="1.1" stroke-opacity="0.9"/>
            <circle cx="100" cy="100" r="27.2" fill="none" stroke="url(#orbitStroke)" stroke-width="0.5" stroke-opacity="0.35" stroke-dasharray="2 4"/>
          </g>
        </svg>

      </div>

      <div class="loader__wordmark">
        <span class="loader__name">${profile.name}</span>
        <span class="loader__role">Social Media · Design · Video</span>
      </div>

      <div class="loader__status" role="status" aria-live="polite" data-loader-status>Preparing the creative space…</div>
      <div class="loader__bar" aria-hidden="true"><div class="loader__fill" data-loader-fill></div></div>
      <button type="button" class="loader__skip" data-loader-skip>Skip intro</button>
    </div>
  `;

  document.body.appendChild(root);

  const fill = root.querySelector('[data-loader-fill]');
  const status = root.querySelector('[data-loader-status]');
  const skip = root.querySelector('[data-loader-skip]');

  const messages = [
    [0, 'Preparing the creative space…'],
    [28, 'Bringing visual stories together…'],
    [62, 'Loading the portfolio…'],
    [90, 'Almost there…'],
  ];

  let done = false;
  let progress = 0;
  let raf = 0;
  let deadlineTimer = 0;

  const setProgress = (value) => {
    progress = Math.max(progress, Math.min(value, 100));
    fill.style.width = `${progress}%`;
    const msg = messages.filter(([at]) => progress >= at).pop();
    if (msg && status.textContent !== msg[1]) status.textContent = msg[1];
  };

  const finish = (reason = 'ready') => {
    if (done) return;
    done = true;
    setProgress(100);
    status.textContent = 'Welcome.';
    cancelAnimationFrame(raf);
    clearTimeout(deadlineTimer);
    setTimeout(() => {
      root.classList.add('is-done');
      document.body.classList.remove('is-locked');
      root.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => root.remove(), 1100);
      onComplete?.(reason);
    }, 420);
  };

  skip.addEventListener('click', () => finish('skipped'));

  // ── Real progress ────────────────────────────────────────────────────────
  const heroImages = Array.from(document.querySelectorAll('[data-critical-image]'));
  const total = Math.max(heroImages.length, 1);
  let settled = 0;

  const bump = () => {
    settled += 1;
    setProgress(15 + (settled / total) * 82);
    if (settled >= total) finish('images');
  };

  heroImages.forEach((img) => {
    if (img.complete && img.naturalWidth > 0) bump();
    else {
      img.addEventListener('load', bump, { once: true });
      img.addEventListener('error', bump, { once: true });
    }
  });

  const tick = () => {
    if (done) return;
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
      setProgress(Math.min(progress + 4, 30));
    } else {
      setProgress(Math.min(progress + 2, 22));
    }
    raf = requestAnimationFrame(tick);
  };
  tick();

  // Hard ceiling: never trap the visitor behind a stalled asset.
  deadlineTimer = window.setTimeout(() => finish('timeout'), 5200);

  document.body.classList.add('is-locked');

  return { finish, root };
}
