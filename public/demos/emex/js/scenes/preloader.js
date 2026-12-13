/* =========================================================================
   СЦЕНА 0 — ПРЕЛОАДЕР. Счётчик 000 → 100 (время, не скролл — так задумано).
   Минимальная длительность — MIN_MS, чтобы счётчик успели увидеть.
   ========================================================================= */
import gsap from 'gsap';
import { REDUCED_MOTION } from '../config.js';

const MIN_MS = 1600;

export function runPreloader() {
  const el = document.getElementById('preloader');
  const count = document.getElementById('pre-count');
  const bar = document.getElementById('pre-bar');
  if (!el) return Promise.resolve();
  if (REDUCED_MOTION) { el.remove(); return Promise.resolve(); }

  return new Promise((resolve) => {
    const state = { v: 0 };
    gsap.timeline({ onComplete: resolve })
      .to(state, {
        v: 100, duration: MIN_MS / 1000, ease: 'power2.inOut',
        onUpdate: () => {
          const n = Math.round(state.v);
          count.textContent = String(n).padStart(3, '0');
          bar.style.width = n + '%';
        },
      })
      .to(el, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.15')
      .add(() => el.remove());
  });
}
