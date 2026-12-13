/* =========================================================================
   CONFIG — цвета 3D-сцен и общие настройки.
   Цвета интерфейса (CSS) лежат в style.css → :root. Держите их в паре.
   ========================================================================= */

export const COLORS = {
  yellow: 0xffd20f,      // фирменный акцент: коробка, контейнер, полосы
  yellowDeep: 0xe8b800,  // тень/ребра жёлтых объектов
  ink: 0x151515,         // «чёрный» — буквы, стяжки, шины
  graphite: 0x2b2b2b,    // краны, погрузчик, тягач
  steel: 0x8b8f92,       // металл, решётки
  white: 0xf7f7f3,       // корпуса, здания
  concrete: 0xdedcd5,    // земля, причал
  sea: 0xc3ccd0,         // вода
  bgLight: 0xf1f0eb,     // фон светлых 3D-сцен
};

/** Медиа-условия: телефон и «без анимаций» */
export const IS_MOBILE = window.matchMedia('(max-width: 767px)').matches;
export const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ссылки кнопок */
export const LINKS = {
  search: 'https://emex.ru/',
  suppliers: 'https://emex.ru/about',
};
