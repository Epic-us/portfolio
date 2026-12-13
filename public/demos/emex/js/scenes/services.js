/* =========================================================================
   СЦЕНА 9 — КОМУ ВЕЗЁМ.
   Четыре строки с крупной типографикой и чертежами деталей (SVG, код).
   Тексты — в i18n.js (ключи svc.1..4.title / text).
   ========================================================================= */
import gsap from 'gsap';
import { REDUCED_MOTION } from '../config.js';

/* Чертежи в стиле blueprint, viewBox 0 0 220 140 */
const DRAWINGS = [
  // 1. тормозной диск — автовладельцам
  `<circle class="bp" cx="80" cy="70" r="56"/><circle class="bp-acc" cx="80" cy="70" r="22"/>
   <circle class="bp" cx="80" cy="70" r="8"/>
   ${[0, 72, 144, 216, 288].map((a) => `<circle class="bp" cx="${80 + 14 * Math.cos(a * Math.PI / 180)}" cy="${70 + 14 * Math.sin(a * Math.PI / 180)}" r="2.5"/>`).join('')}
   <line class="bp-thin" x1="24" y1="70" x2="200" y2="70"/><line class="bp-thin" x1="80" y1="8" x2="80" y2="132"/>
   <line class="bp" x1="150" y1="14" x2="150" y2="126"/><text x="156" y="72">Ø 280</text>`,
  // 2. табличка VIN — профессионалам
  `<rect class="bp" x="14" y="34" width="192" height="72" rx="4"/>
   <rect class="bp-acc" x="14" y="34" width="40" height="72" rx="4"/>
   <text x="62" y="58">VIN</text><text x="62" y="78">XW8••••••••••••••</text><text x="62" y="96">OEM 4F0 615 301 •</text>
   <line class="bp-thin" x1="14" y1="120" x2="206" y2="120"/><text x="96" y="134">17 SYM</text>`,
  // 3. коробка в изометрии — поставщикам
  `<path class="bp-acc" d="M60 52 L110 28 L160 52 L110 76 Z"/>
   <path class="bp" d="M60 52 V104 L110 128 V76 M160 52 V104 L110 128"/>
   <path class="bp" d="M85 40 L135 64 V82"/>
   <line class="bp-thin" x1="168" y1="52" x2="168" y2="104"/><text x="174" y="82">H</text>
   <text x="20" y="20">SKU ×47M</text>`,
  // 4. штабель поддонов — опту и СТО
  `${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect class="${r === 2 && c === 1 ? 'bp-acc' : 'bp'}" x="${40 + c * 46}" y="${20 + r * 30}" width="42" height="26"/>`).join('')).join('')}
   <rect class="bp" x="36" y="110" width="146" height="8"/>
   <line class="bp" x1="46" y1="118" x2="46" y2="126"/><line class="bp" x1="109" y1="118" x2="109" y2="126"/><line class="bp" x1="172" y1="118" x2="172" y2="126"/>
   <line class="bp-thin" x1="36" y1="134" x2="182" y2="134"/><text x="190" y="72">1×</text>`,
];

export function initServices(list) {
  list.innerHTML = DRAWINGS.map((svg, i) => `
    <article class="svc">
      <span class="svc__n">0${i + 1}</span>
      <h3 class="svc__t" data-i18n="svc.${i + 1}.title"></h3>
      <p class="svc__d" data-i18n="svc.${i + 1}.text"></p>
      <svg class="svc__bp" viewBox="0 0 220 140" aria-hidden="true">${svg}</svg>
    </article>`).join('');

  if (REDUCED_MOTION) return;
  list.querySelectorAll('.svc').forEach((row) => {
    gsap.from(row.children, {
      y: 40, opacity: 0, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: row, start: 'top 92%', end: 'top 60%', scrub: true },
    });
  });
}
