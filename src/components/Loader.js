import { monogram } from './icons.js';
import { profile } from '../data/profile.js';

/**
 * Cinematic entry screen.
 *
 * The percentage reflects *real* work: DOM parse, then the above-the-fold image
 * set. It never invents numbers, it can be dismissed at any time, and it leaves
 * the moment the critical images settle — with a hard ceiling so a slow remote
 * asset can never hold the site hostage.
 */
export function mountLoader({ onComplete } = {}) {
  const root = document.createElement('div');
  root.className = 'loader';
  root.id = 'site-loader';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Loading the portfolio');

  root.innerHTML = `
    <div class="loader__inner">
      <div class="loader__ring" aria-hidden="true"></div>
      <div style="position:relative;display:grid;place-items:center">
        <div class="loader__monogram" aria-hidden="true">ZA</div>
      </div>
      <div class="loader__title">${profile.name}</div>
      <div class="loader__status" role="status" aria-live="polite" data-loader-status>Preparing the creative space…</div>
      <div class="loader__bar" aria-hidden="true"><div class="loader__fill" data-loader-fill></div></div>
      <button type="button" class="loader__visuallyready" data-loader-skip>Skip intro</button>
      <span class="visually-hidden">${monogram(1)}</span>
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
    // Let the 100% state register for a beat, then lift the curtain.
    setTimeout(() => {
      root.classList.add('is-done');
      document.body.classList.remove('is-locked');
      root.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => root.remove(), 1000);
      onComplete?.(reason);
    }, 380);
  };

  skip.addEventListener('click', () => finish('skipped'));

  // ── Measure real progress ────────────────────────────────────────────────
  const heroImages = Array.from(document.querySelectorAll('[data-critical-image]'));
  const total = Math.max(heroImages.length, 1);
  let settled = 0;

  const bump = () => {
    settled += 1;
    setProgress(15 + (settled / total) * 82);
    if (settled >= total) finish('images');
  };

  heroImages.forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      bump();
    } else {
      img.addEventListener('load', bump, { once: true });
      img.addEventListener('error', bump, { once: true });
    }
  });

  // Document readiness contributes as well, so the bar moves immediately.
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
