/* =========================================================================
   MAIN — точка входа.
   Подключает плавный скролл (Lenis), GSAP ScrollTrigger, язык и все сцены.
   Сцены лежат в js/scenes/*, тексты — в js/i18n.js, цвета — в js/config.js.
   ========================================================================= */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { applyLang } from './js/i18n.js';
import { REDUCED_MOTION, LINKS } from './js/config.js';
import { runPreloader } from './js/scenes/preloader.js';
import { initHero } from './js/scenes/hero.js';
import { initRoute } from './js/scenes/route.js';
import { initSort } from './js/scenes/sort.js';
import { initPickup } from './js/scenes/pickup.js';
import { initNumbers } from './js/scenes/numbers.js';
import { initServices } from './js/scenes/services.js';
import { initCta } from './js/scenes/cta.js';

gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement;
if (REDUCED_MOTION) root.classList.add('rm');
document.body.classList.add('is-loading');
history.scrollRestoration = 'manual';

/** Привязывает прогресс секции (0..1) к колбэку. Это и есть scrub. */
function scrubSection(el, onProgress) {
  if (REDUCED_MOTION) return;
  ScrollTrigger.create({
    trigger: el, start: 'top top', end: 'bottom bottom',
    onUpdate: (st) => onProgress(st.progress),
    onRefresh: (st) => onProgress(st.progress),
  });
}

async function boot() {
  // 0) ссылки и DOM, который строят модули (до перевода!)
  document.querySelectorAll('[data-link]').forEach((a) => (a.href = LINKS[a.dataset.link] || a.href));
  initServices(document.getElementById('services-list'));

  // 1) язык
  applyLang();
  document.querySelectorAll('[data-lang-btn]').forEach((b) =>
    b.addEventListener('click', () => { applyLang(b.dataset.langBtn); ScrollTrigger.refresh(); })
  );

  // 2) плавный скролл
  let lenis = null;
  if (!REDUCED_MOTION) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.__lenis = lenis; // для отладки из консоли: __lenis.scrollTo(y, { immediate: true })
    document.querySelectorAll('a[href^="#"]').forEach((a) =>
      a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { duration: 1.6 }); })
    );
  }

  // 3) сцены
  const heroTitle = document.querySelector('.hero__title');
  const heroSub = document.querySelector('.hero__sub');
  const heroScroll = document.querySelector('.hero__scroll');
  const hero = initHero(document.getElementById('hero-canvas'), {
    onProgressText: (k) => {
      if (REDUCED_MOTION) return;
      heroTitle.style.opacity = k; heroTitle.style.transform = `translateY(${(1 - k) * 30}px)`;
      heroSub.style.opacity = k; heroSub.style.transform = `translateY(${(1 - k) * 20}px)`;
      heroScroll.style.opacity = 1 - k;
    },
  });
  const route = initRoute(document.getElementById('route-canvas'));
  const sort = initSort();
  const pickup = initPickup();
  initNumbers();
  initCta(document.getElementById('cta-hook'));

  scrubSection(document.getElementById('hero'), hero.setProgress);
  scrubSection(document.getElementById('route'), route.setProgress);
  scrubSection(document.getElementById('sort'), sort.setProgress);
  scrubSection(document.getElementById('pickup'), pickup.setProgress);

  // статичная версия: финальные состояния
  if (REDUCED_MOTION) {
    hero.setProgress(1);
    route.setProgress(0.42);
    sort.setProgress(1);
    pickup.setProgress(1);
  }

  // 4) единый цикл рендера 3D (каждая сцена сама пропускает кадр, если вне экрана)
  // В режиме reduced-motion кадр перерисовывается только при прокрутке/ресайзе.
  let last = performance.now();
  let dirty = 30;
  if (REDUCED_MOTION) {
    const mark = () => (dirty = 8);
    window.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
  }
  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = (now - last) / 1000; last = now;
    if (REDUCED_MOTION) { if (dirty <= 0) return; dirty--; }
    hero.render(dt);
    route.render(dt);
  });

  // 5) цвет навигации под тему секции
  const nav = document.getElementById('nav');
  document.querySelectorAll('main > section[data-theme], footer[data-theme]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 32px', end: 'bottom 32px',
      onToggle: (st) => { if (st.isActive) nav.dataset.on = sec.dataset.theme === 'dark' ? 'dark' : 'light'; },
    });
  });
  // внутри маршрута навигация лежит поверх светлого 3D — оставляем тёмный текст
  nav.dataset.on = 'light';

  // 6) прелоадер
  await document.fonts.ready.catch(() => {});
  await runPreloader();
  document.body.classList.remove('is-loading');
  ScrollTrigger.refresh();
  lenis?.start();
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('preloader')?.remove();
  document.body.classList.remove('is-loading');
});
