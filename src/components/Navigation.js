import { icons } from './icons.js';
import { profile, whatsappLink, defaultWhatsAppMessage } from '../data/profile.js';
import { $, $$, trapFocus } from '../lib/dom.js';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Portfolio' },
  { id: 'videos', label: 'Videos' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Floating glass header + mobile drawer.
 * - becomes opaque on scroll
 * - highlights the section currently in view
 * - full keyboard support with a focus trap while the drawer is open
 */
export function mountNavigation() {
  const header = $('#site-header');
  if (!header) return;

  const navList = header.querySelector('[data-nav-list]');
  navList.innerHTML = LINKS.map(
    (link) => `<li><a class="nav__link" href="#${link.id}" data-nav-link data-section="${link.id}">${link.label}</a></li>`
  ).join('');

  const cta = header.querySelector('[data-nav-cta]');
  cta.href = whatsappLink(defaultWhatsAppMessage);
  cta.innerHTML = `${icons.whatsapp}<span class="btn__label btn--cta-label">Let's Talk</span>`;

  // ── Drawer ───────────────────────────────────────────────────────────────
  const toggle = header.querySelector('[data-nav-toggle]');
  const drawer = $('#site-drawer');
  drawer.innerHTML = `
    <nav aria-label="Mobile">
      ${LINKS.map(
        (link, i) =>
          `<a class="drawer__link" href="#${link.id}" data-drawer-link>${link.label}<span>0${i + 1}</span></a>`
      ).join('')}
    </nav>
    <div class="drawer__foot">
      <a class="btn btn--primary btn--block" href="${whatsappLink(defaultWhatsAppMessage)}" target="_blank" rel="noopener noreferrer">
        ${icons.whatsapp}<span class="btn__label">Chat on WhatsApp</span>
      </a>
      <a class="btn btn--ghost btn--block" href="mailto:${profile.email}">
        ${icons.mail}<span class="btn__label">Send an Email</span>
      </a>
      <p class="small" style="margin:.4rem 0 0">${profile.phoneDisplay} · ${profile.email}</p>
    </div>
  `;

  let releaseTrap = null;
  let lastFocused = null;

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    releaseTrap?.();
    releaseTrap = null;
    lastFocused?.focus?.();
  };

  const openDrawer = () => {
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    releaseTrap = trapFocus(drawer);
    drawer.querySelector('a')?.focus();
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) closeDrawer();
    else openDrawer();
  });

  $$('[data-drawer-link]', drawer).forEach((link) =>
    link.addEventListener('click', () => closeDrawer())
  );

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
  });

  // Close the drawer when the viewport grows past the breakpoint.
  const mq = window.matchMedia('(min-width: 961px)');
  mq.addEventListener('change', (e) => {
    if (e.matches && drawer.classList.contains('is-open')) closeDrawer();
  });

  // ── Scroll state ─────────────────────────────────────────────────────────
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('is-stuck', window.scrollY > 24);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Active section ───────────────────────────────────────────────────────
  const links = $$('[data-nav-link]', header);
  const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let best = null;
        let bestRatio = 0.12;
        visible.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            best = id;
          }
        });
        links.forEach((link) => {
          const isCurrent = link.dataset.section === best;
          if (isCurrent) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      },
      { threshold: [0, 0.15, 0.4, 0.7], rootMargin: '-20% 0px -45% 0px' }
    );
    sections.forEach((section) => observer.observe(section));
  }
}
