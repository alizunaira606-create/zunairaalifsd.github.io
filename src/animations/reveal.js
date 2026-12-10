import { prefersReducedMotion } from '../three/quality.js';

/**
 * Scroll reveal using IntersectionObserver — no scroll listeners, no layout
 * thrash, and elements are unobserved once they have played.
 */
export function initReveal({ stagger = 80 } = {}) {
  const targets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (targets.length === 0) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    targets.forEach((node) => node.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        const index = Number(node.dataset.revealIndex || 0);
        node.style.setProperty('--reveal-delay', `${Math.min(index * stagger, 360)}ms`);
        node.classList.add('is-in');
        observer.unobserve(node);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );

  // Give siblings in the same container a natural cascade.
  const groups = new Map();
  targets.forEach((node) => {
    const parent = node.parentElement ?? document.body;
    const count = groups.get(parent) ?? 0;
    node.dataset.revealIndex = String(count);
    groups.set(parent, count + 1);
    observer.observe(node);
  });
}

/**
 * Smooth scroll for same-page anchors, with focus moved to the target so
 * keyboard and screen-reader users land where the page did.
 */
export function initAnchorScrolling() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute('href');
    if (!hash || hash === '#' || hash.length < 2) return;
    if (hash.startsWith('#work:')) return; // handled by the gallery filter

    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    const reduced = prefersReducedMotion();
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', hash);

    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    // Wait for the smooth scroll before moving focus, so the page doesn't jump.
    window.setTimeout(() => target.focus({ preventScroll: true }), reduced ? 0 : 520);
  });
}

/**
 * Pointer parallax for elements tagged [data-parallax].
 * Only runs on fine pointers and stops entirely when the user scrolls past the
 * hero, so mid-page reading is never disturbed.
 */
export function initParallax() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const nodes = Array.from(document.querySelectorAll('[data-parallax]'));
  if (!nodes.length) return;

  let raf = 0;
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;

  const loop = () => {
    px += (tx - px) * 0.055;
    py += (ty - py) * 0.055;

    nodes.forEach((node) => {
      const depth = parseFloat(node.dataset.depth || '0.06');
      node.style.setProperty('--px', `${px * depth * 100}px`);
      node.style.setProperty('--py', `${py * depth * 100}px`);
      node.style.translate = `${px * depth * 42}px ${py * depth * 42}px`;
    });

    if (Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = 0;
    }
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (window.scrollY > window.innerHeight * 1.1) return;
      tx = (event.clientX / window.innerWidth) * 2 - 1;
      ty = (event.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    },
    { passive: true }
  );
}
