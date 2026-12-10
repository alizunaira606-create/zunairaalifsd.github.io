import { icons } from './icons.js';
import { profile } from '../data/profile.js';
import { media, srcSet, assetUrl } from '../data/media.js';
import { el } from '../lib/dom.js';

/** Floating artwork satellites — real supplied pieces, not stock decoration. */
const SATELLITES = [
  { cls: 'sat--a', slug: 'rozzey-menu-poster', tag: 'Rozzey Cafe' },
  { cls: 'sat--b', slug: 'flameson-logo', tag: 'Flames On' },
  { cls: 'sat--c', slug: 'flameson-menu-poster', tag: 'Menu design' },
  { cls: 'sat--d', slug: 'rozzey-full-menu', tag: 'Print' },
];

export function mountHero(root) {
  const stage = root.querySelector('[data-hero-stage]');
  if (stage) {
    SATELLITES.forEach((sat, index) => {
      const piece = media[sat.slug];
      if (!piece) return;
      const node = el('figure', {
        class: `sat ${sat.cls}`,
        'data-parallax': String(index + 1),
        'data-depth': String([0.06, 0.09, 0.075, 0.05][index] ?? 0.06),
      }, [
        el('img', {
          src: assetUrl(sat.slug, piece.widths[1] ?? piece.widths[0]),
          srcset: srcSet(sat.slug),
          sizes: '(max-width: 640px) 30vw, 18vw',
          width: piece.w,
          height: piece.h,
          alt: '',
          loading: 'eager',
          decoding: 'async',
          'data-critical-image': true,
          'aria-hidden': 'true',
        }),
        el('figcaption', { class: 'sat__tag', text: sat.tag }),
      ]);
      stage.appendChild(node);
    });
  }

  // The hero CTA scrolls to the in-page form (better for people who want to
  // write details). The WhatsApp shortcut lives in the header and the contact
  // section, so nobody is forced into one channel.
  const cta = root.querySelector('[data-hero-cta]');
  if (cta) cta.href = '#contact';

  const intro = root.querySelector('[data-hero-intro]');
  if (intro) intro.textContent = profile.intro;

  // Gentle 3D tilt on the composition, driven by the pointer (desktop only).
  const composition = root.querySelector('.hero__stage');
  if (composition && window.matchMedia('(pointer: fine)').matches) {
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const loop = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      composition.style.transform = `rotateX(${currentY * -4}deg) rotateY(${currentX * 5}deg)`;
      if (Math.abs(targetX - currentX) > 0.0005 || Math.abs(targetY - currentY) > 0.0005) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };

    root.addEventListener('pointermove', (event) => {
      const rect = root.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      targetY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    });

    root.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  return { icons };
}
