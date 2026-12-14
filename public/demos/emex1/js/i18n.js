/* =========================================================================
   ТЕКСТЫ САЙТА (RU / EN) — единственное место, где их нужно править.
   В HTML у элемента стоит data-i18n="ключ" — сюда подставляется текст.
   Можно использовать простой HTML: <br>, <em>, <b>.
   [ЦИФРА] — заглушки там, где на emex.ru/about нет подтверждённых данных.
   Цифры без заглушек взяты со страницы emex.ru/about (декабрь 2026).
   ========================================================================= */

export const TEXTS = {
  ru: {
    'meta.title': 'Emex — путь детали. Концепт',

    'nav.route': 'Маршрут',
    'nav.sort': 'Сортировка',
    'nav.pickup': 'Выдача',
    'nav.numbers': 'Цифры',
    'nav.services': 'Кому',
    'nav.cta': 'Найти деталь',

    'num.n1': 'пунктов выдачи',
    'num.n2': 'городов России и СНГ',
    'num.n3': 'товаров в каталоге',
    'num.n4': 'доставка до пункта выдачи',
    'num.unit3': 'млн',
    'num.unit4': '₽',

    'svc.kicker': '09 — Кому везём',
    'svc.title': 'Одна сеть —<br>четыре сценария',
    'svc.1.title': 'Автовладельцам',
    'svc.1.text': 'Подберём деталь в чате по лучшей цене и привезём в пункт выдачи рядом с домом.',
    'svc.2.title': 'Профессионалам',
    'svc.2.text': 'Быстрый поиск с подсказками по номерам деталей и VIN. Статус каждой позиции — онлайн.',
    'svc.3.title': 'Поставщикам',
    'svc.3.text': 'Шире рынок сбыта: ваши товары доезжают до покупателей по всей России и СНГ. Решения — на основе аналитики.',
    'svc.4.title': 'Оптовикам и СТО',
    'svc.4.text': 'Надёжные поставщики и партии любых товаров — одним заказом и одной доставкой.',

    'cta.btn2': 'Стать поставщиком',

    'foot.concept': 'Концепт. Неофициальный сайт',
  },

  en: {
    'meta.title': 'Emex — the journey of a part. Concept',

    'nav.route': 'Route',
    'nav.sort': 'Sorting',
    'nav.pickup': 'Pickup',
    'nav.numbers': 'Numbers',
    'nav.services': 'Who',
    'nav.cta': 'Find a part',

    'num.n1': 'pickup points',
    'num.n2': 'cities in Russia & CIS',
    'num.n3': 'products in the catalogue',
    'num.n4': 'delivery to a pickup point',
    'num.unit3': 'M',
    'num.unit4': '₽',

    'svc.kicker': '09 — Who we deliver for',
    'svc.title': 'One network,<br>four scenarios',
    'svc.1.title': 'Car owners',
    'svc.1.text': 'We pick the right part in chat at the best price and bring it to a pickup point near home.',
    'svc.2.title': 'Professionals',
    'svc.2.text': 'Fast search with hints by part number and VIN. Live status for every line.',
    'svc.3.title': 'Suppliers',
    'svc.3.text': 'A wider market: your goods reach buyers across Russia and the CIS. Decisions backed by analytics.',
    'svc.4.title': 'Wholesale & workshops',
    'svc.4.text': 'Reliable suppliers and batches of any goods — in one order and one delivery.',

    'cta.btn2': 'Become a supplier',

    'foot.concept': 'Concept. Unofficial website',
  },
};

Object.assign(TEXTS.ru, {
  "story.kicker": "Логистика автозапчастей",
  "story.title": "Путь<br>детали",
  "story.description": "Как автозапчасти со всего мира попадают в&nbsp;ваши руки",
  "story.play": "Смотреть ролик",
  "story.scroll": "Листайте вниз",
  "story.start": "Начало",
  "story.about": "О компании",
  "story.source": "Данные EMEX ↗",
  "story.pause": "Пауза",
  "story.resume": "Продолжить",
  "story.replay": "Смотреть заново",
  "story.prev": "Назад",
  "story.next": "Далее",
  "story.close": "Закрыть",
  "story.menu": "Меню",
  "story.map": "Пример маршрута",
  "story.s1": [
    "Отправка",
    "Морем",
    "В контейнере на борту — ваш тормозной диск. Впереди путь через Северное и Балтийское моря."
  ],
  "story.s2": [
    "Морской маршрут",
    "В пути",
    "Амстердам → Санкт-Петербург"
  ],
  "story.s3": [
    "Доставка на склад",
    "По трассе",
    "В порту контейнер перегружают на тягач. Следующая остановка — склад в Москве."
  ],
  "story.s4": [
    "Сортировка",
    "Код<br>заказа",
    "Сканер считывает штрихкод. Коробка уходит на линию доставки в ваш пункт выдачи."
  ],
  "story.s5": [
    "Пункт выдачи",
    "Заказ<br>приехал",
    "Вы называете номер заказа и получаете коробку. Осталось проверить деталь."
  ],
  "story.s6": [
    "Заказ получен",
    "Деталь<br>у вас",
    "Вы открываете коробку. Внутри — тот самый тормозной диск."
  ]
});
Object.assign(TEXTS.en, {
  "story.kicker": "Auto parts logistics",
  "story.title": "The journey<br>of a part",
  "story.description": "How auto parts travel from around the world into your hands",
  "story.play": "Watch film",
  "story.scroll": "Scroll down",
  "story.start": "Start",
  "story.about": "About EMEX",
  "story.source": "EMEX figures ↗",
  "story.pause": "Pause",
  "story.resume": "Continue",
  "story.replay": "Watch again",
  "story.prev": "Previous",
  "story.next": "Next",
  "story.close": "Close",
  "story.menu": "Menu",
  "story.map": "Sample route",
  "story.s1": [
    "Departure",
    "By sea",
    "Your brake disc is packed inside a container on board. The ship sets off across the North Sea and the Baltic."
  ],
  "story.s2": [
    "Sea route",
    "In transit",
    "Amsterdam → Saint Petersburg"
  ],
  "story.s3": [
    "To the warehouse",
    "By road",
    "At the port, a truck takes over. Next stop, the warehouse in Moscow."
  ],
  "story.s4": [
    "Sorting",
    "One scan",
    "The scanner reads the barcode on the box and routes your order to the right pickup point."
  ],
  "story.s5": [
    "Pickup point",
    "It’s here",
    "A member of staff finds your box and hands it across the counter. Time to check the part."
  ],
  "story.s6": [
    "Order collected",
    "In your<br>hands",
    "You open the box. Inside is the very brake disc you ordered."
  ]
});
let current='ru';
try { if(localStorage.getItem('emex-lang')==='en') current='en'; } catch { /* Storage disabled. */ }
export const t=(key)=>TEXTS[current][key] ?? TEXTS.ru[key] ?? key;
export function applyLang(lang=current){
  current=lang==='en'?'en':'ru';
  try {localStorage.setItem('emex-lang',current);} catch { /* Keep the language in memory. */ }
  document.documentElement.lang=current;
  document.title=t('meta.title');
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.innerHTML=t(el.dataset.i18n);});
  document.querySelectorAll('[data-lang-btn]').forEach(el=>{
    el.classList.toggle('is-active',el.dataset.langBtn===current);
    el.setAttribute('aria-pressed',String(el.dataset.langBtn===current));
  });
}
