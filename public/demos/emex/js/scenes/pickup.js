/* =========================================================================
   СЦЕНА 7 — ПУНКТ ВЫДАЧИ.
   Серия кадров одного фасада с одного ракурса плавно сменяется по скроллу
   (assets/pickup-01..04.webp; пока их нет — градиентные заглушки).
   Рядом часы 06:00 → 19:00 и карточка этапа со статусом заказа.
   ========================================================================= */
import { clamp, range } from '../three-kit.js';
import { t, onLangChange } from '../i18n.js';

const CLOCK_FROM = 6 * 60, CLOCK_TO = 19 * 60; // минуты

export function initPickup() {
  const frames = [...document.querySelectorAll('#frames .frame')];
  const timeEl = document.getElementById('pick-time');
  const idxEl = document.getElementById('pick-idx');
  const statusEl = document.getElementById('pick-status');
  const capEl = document.getElementById('pick-caption');
  const prog = document.getElementById('pick-progress');
  const n = frames.length;
  let last = -1, p = 0;

  function text(i) {
    capEl.textContent = t(`pick.f${i + 1}`);
    statusEl.textContent = t(`pick.s${i + 1}`);
    idxEl.textContent = String(i + 1).padStart(2, '0');
  }

  function setProgress(v) {
    p = clamp(v);
    // кадры: каждый следующий проявляется поверх предыдущего
    const f = p * (n - 1);
    frames.forEach((fr, i) => {
      const o = i === 0 ? 1 : clamp((f - (i - 1) - 0.55) / 0.45);
      fr.style.opacity = o;
      // лёгкий наезд камеры — как будто подходим ближе
      fr.style.transform = `scale(${1.08 - p * 0.08})`;
    });
    const mins = Math.round(CLOCK_FROM + (CLOCK_TO - CLOCK_FROM) * p);
    timeEl.textContent = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    const i = Math.min(n - 1, Math.round(f));
    if (i !== last) { last = i; text(i); }
    prog.style.width = (range(p, 0, 1) * 100).toFixed(1) + '%';
  }

  onLangChange(() => { last = -1; setProgress(p); });
  setProgress(0);
  return { setProgress };
}
