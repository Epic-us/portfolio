/* =========================================================================
   СЦЕНА 6 — СОРТИРОВКА.
   SVG-чертёж конвейера: коробки едут по ленте через арку сканера,
   пост контроля качества и доупаковку. Всё — по скроллу.
   Счётчик 000 000 → 200 000 («обрабатывает 200 000 заказов в сутки», emex.ru/about).
   ========================================================================= */
import { clamp, range, easeInOut } from '../three-kit.js';

const TARGET = 200000;
const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.appendChild(e);
  return e;
}

export function initSort() {
  const svg = document.getElementById('conveyor');
  const count = document.getElementById('sort-count');
  const steps = [...document.querySelectorAll('.sort__steps li')];

  /* ---------- чертёж ---------- */
  // сетка
  const grid = el('g', { opacity: 0.5 }, svg);
  for (let x = 0; x <= 800; x += 40) el('line', { x1: x, y1: 0, x2: x, y2: 520, class: 'bp', 'stroke-opacity': 0.25 }, grid);
  for (let y = 0; y <= 520; y += 40) el('line', { x1: 0, y1: y, x2: 800, y2: y, class: 'bp', 'stroke-opacity': 0.25 }, grid);

  // лента (вид сбоку): верх ленты на y=300
  const BELT_Y = 300;
  el('rect', { x: 20, y: BELT_Y, width: 760, height: 22, rx: 11, class: 'bp', 'stroke-width': 1.5 }, svg);
  const rollers = [];
  for (let x = 40; x <= 760; x += 40) {
    const g = el('g', { transform: `translate(${x} ${BELT_Y + 11})` }, svg);
    el('circle', { r: 9, class: 'bp' }, g);
    rollers.push(el('line', { x1: -9, y1: 0, x2: 9, y2: 0, class: 'bp' }, g));
  }
  for (let x = 80; x <= 720; x += 160) el('line', { x1: x, y1: BELT_Y + 22, x2: x, y2: 440, class: 'bp' }, svg);
  el('line', { x1: 20, y1: 440, x2: 780, y2: 440, class: 'bp' }, svg);

  // посты: сканер, качество, упаковка
  const posts = [
    { x: 220, label: 'SCAN' },
    { x: 420, label: 'QC / LAB' },
    { x: 620, label: 'PACK' },
  ];
  const postEls = posts.map((pt) => {
    const g = el('g', {}, svg);
    el('path', { d: `M${pt.x - 50} ${BELT_Y} V${BELT_Y - 150} H${pt.x + 50} V${BELT_Y}`, class: 'bp', 'stroke-width': 1.5 }, g);
    const beam = el('line', { x1: pt.x, y1: BELT_Y - 145, x2: pt.x, y2: BELT_Y - 4, stroke: '#ffd20f', 'stroke-width': 2, opacity: 0 }, g);
    el('text', { x: pt.x - 48, y: BELT_Y - 160 }, g).textContent = pt.label;
    return { ...pt, beam };
  });

  // размерные линии
  el('line', { x1: 20, y1: 480, x2: 780, y2: 480, class: 'bp bp-dash' }, svg);
  el('text', { x: 360, y: 500 }, svg).textContent = 'L = 7 600 мм';
  el('text', { x: 24, y: 30 }, svg).textContent = 'EMX / SORT LINE A-01 · M 1:50';

  // коробки
  const boxes = [];
  for (let i = 0; i < 9; i++) {
    const g = el('g', {}, svg);
    const w = 56 + (i % 3) * 10, h = 44 + ((i * 2) % 3) * 12;
    const isOurs = i === 4;
    el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: isOurs ? '#ffd20f' : 'none', stroke: isOurs ? '#ffd20f' : 'rgba(255,255,255,.55)', 'stroke-width': 1.5 }, g);
    if (isOurs) {
      el('path', { d: `M${-w / 2 + 6} ${-h + 6} L${w / 2 - 6} -6 M${w / 2 - 6} ${-h + 6} L${-w / 2 + 6} -6`, stroke: '#111', 'stroke-width': 7 }, g);
    } else {
      el('line', { x1: -w / 2, y1: -h + 10, x2: w / 2, y2: -h + 10, class: 'bp' }, g);
    }
    boxes.push({ g, w, isOurs });
  }

  /* ---------- прогресс ---------- */
  function setProgress(p) {
    p = clamp(p);
    const shift = p * 900;
    boxes.forEach((b, i) => {
      const x = -120 + i * 130 + shift - 380;
      b.g.setAttribute('transform', `translate(${x} ${BELT_Y})`);
      b.g.style.opacity = x < 0 || x > 800 ? 0 : 1;
    });
    rollers.forEach((r, i) => r.setAttribute('transform', `rotate(${shift * 3.2 + i * 10})`));
    // где сейчас «наша» коробка
    const ours = -120 + 4 * 130 + shift - 380;
    postEls.forEach((pt, i) => {
      const on = Math.abs(ours - pt.x) < 60;
      pt.beam.setAttribute('opacity', on ? 1 : 0);
      steps[i]?.classList.toggle('is-on', ours > pt.x - 60);
    });
    const n = Math.round(easeInOut(range(p, 0.05, 0.85)) * TARGET);
    count.textContent = n.toLocaleString('ru-RU').replace(/ /g, ' ').padStart(7, '0');
  }

  setProgress(0);
  return { setProgress };
}
