/* =========================================================================
   СЦЕНА 10 — ФИНАЛ.
   Крюк крана спускается по скроллу и держит коробку Emex.
   Микро-взаимодействие: груз раскачивается за курсором (пружинный маятник).
   ========================================================================= */
import gsap from 'gsap';
import { REDUCED_MOTION } from '../config.js';

export function initCta(holder) {
  holder.innerHTML = `
  <svg viewBox="0 0 260 900" preserveAspectRatio="xMidYMin meet">
    <g id="cta-swing">
      <line x1="130" y1="0" x2="130" y2="430" stroke="#111" stroke-width="3"/>
      <!-- крюковая обойма -->
      <rect x="98" y="430" width="64" height="70" rx="6" fill="#111"/>
      <rect x="98" y="452" width="64" height="12" fill="#ffd20f"/>
      <circle cx="130" cy="476" r="6" fill="#ffd20f"/>
      <!-- крюк -->
      <path d="M130 500 V540 a28 28 0 1 1 -28 28" fill="none" stroke="#111" stroke-width="14" stroke-linecap="round"/>
      <!-- стропы -->
      <path d="M130 574 L58 640 M130 574 L202 640" stroke="#111" stroke-width="3" fill="none"/>
      <!-- коробка с X -->
      <g transform="translate(46 640)">
        <rect width="168" height="168" fill="#fff" stroke="#111" stroke-width="4"/>
        <path d="M18 18 L150 150 M150 18 L18 150" stroke="#111" stroke-width="30"/>
        <rect x="100" y="132" width="56" height="26" fill="#ffd20f" stroke="#111" stroke-width="2"/>
      </g>
    </g>
  </svg>`;
  const swing = holder.querySelector('#cta-swing');
  swing.style.transformOrigin = '130px 0px';
  swing.style.transformBox = 'view-box';

  if (REDUCED_MOTION) return;

  // спуск по скроллу (scrub)
  gsap.fromTo(swing, { y: -520 }, {
    y: 0, ease: 'none',
    scrollTrigger: { trigger: '#cta', start: 'top bottom', end: 'top 15%', scrub: true },
  });

  // маятник за курсором — время, не скролл (микро-взаимодействие)
  let angle = 0, vel = 0, target = 0;
  const cta = document.getElementById('cta');
  cta.addEventListener('pointermove', (e) => {
    const r = cta.getBoundingClientRect();
    target = ((e.clientX - r.left) / r.width - 0.5) * 14;
  });
  cta.addEventListener('pointerleave', () => (target = 0));
  gsap.ticker.add(() => {
    vel += (target - angle) * 0.012;
    vel *= 0.94;
    angle += vel;
    swing.style.rotate = `${angle.toFixed(3)}deg`;
  });
}
