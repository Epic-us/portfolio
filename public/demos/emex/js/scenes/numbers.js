/* =========================================================================
   СЦЕНА 8 — ЦИФРЫ + ПАРАЛЛАКС.
   Вырезанные PNG/WebP (assets/cutout-*.webp) едут с разной скоростью
   (data-speed), крупные цифры «досчитываются» по скроллу.
   ========================================================================= */
import gsap from 'gsap';
import { REDUCED_MOTION } from '../config.js';

export function initNumbers() {
  const counters = [...document.querySelectorAll('#numbers [data-count]')];
  const fmt = (v) => Math.round(v).toLocaleString('ru-RU').replace(/ /g, ' ');

  if (REDUCED_MOTION) {
    counters.forEach((c) => (c.textContent = fmt(+c.dataset.count)));
    return;
  }

  counters.forEach((c) => {
    const state = { v: 0 };
    gsap.to(state, {
      v: +c.dataset.count, ease: 'none',
      scrollTrigger: { trigger: '#numbers .numbers__grid', start: 'top 95%', end: 'top 45%', scrub: true },
      onUpdate: () => (c.textContent = fmt(state.v)),
    });
  });

  document.querySelectorAll('#numbers .cutout').forEach((el) => {
    const speed = parseFloat(el.dataset.speed || '0.2');
    gsap.fromTo(el, { y: () => -speed * window.innerHeight }, {
      y: () => speed * window.innerHeight, ease: 'none',
      scrollTrigger: { trigger: '#numbers', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });

  // заголовок «вползает» снизу
  gsap.from('#numbers .numbers__head h2', {
    yPercent: 30, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#numbers', start: 'top 85%', end: 'top 30%', scrub: true },
  });
}
