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

    'pre.label': 'Загружаем маршрут',

    'hero.kicker': 'Логистика автозапчастей',
    'hero.title': 'Автозапчасти вовремя<br>по оптовым ценам',
    'hero.sub': 'Любая деталь — с любой точки на карте до пункта выдачи рядом с вами. Листайте, чтобы проследить путь одной коробки.',
    'hero.scroll': 'Листайте',
    'hero.note': 'X — точка назначения',

    'route.hudLabel': 'Трекинг',
    'route.s1.title': 'Автозавод',
    'route.s1.text': 'Ящик с деталями сходит с площадки завода. Башенный кран разворачивается и ставит его в зону отгрузки у причала.',
    'route.s1.status': 'У поставщика',
    'route.s2.title': 'Погрузка',
    'route.s2.text': 'Погрузчик завозит ящик в контейнер, двери опечатаны. Портальный кран ставит контейнер на борт.',
    'route.s2.status': 'В пути',
    'route.s3.title': 'Морем',
    'route.s3.text': 'Корабль выходит в море. Чем больше масштаб, тем быстрее путь: в пути [ЦИФРА] дней.',
    'route.s3.status': 'В пути',
    'route.s4.title': 'Порт прибытия',
    'route.s4.text': 'Кран снимает контейнер с борта и ставит на тягач. Без перевалки коробок вручную.',
    'route.s4.status': 'В пути',
    'route.s5.title': 'Трасса',
    'route.s5.text': 'Тягач идёт по трассе до склада: [ЦИФРА] км без перегрузки. Колёса считают километры, вы видите статус.',
    'route.s5.status': 'В пути',
    'route.s6.title': 'Склад',
    'route.s6.text': 'Тягач у склада. Двери открываются — ящик на месте и в той же упаковке, что на заводе.',
    'route.s6.status': 'На сортировке',
    'route.ticker': 'Каталог запчастей • Запчасти для ТО • Моторные масла • Аккумуляторы • Шины • Диски • Лампы и свет • Щётки стеклоочистителя • ',
    'route.nodes': 'Завод|Погрузка|Море|Порт|Трасса|Склад',

    'sort.kicker': '06 — Сортировка',
    'sort.title': 'Сортировка<br>без человеческого<br>фактора',
    'sort.text': 'В сортировке и доставке работают автоматизированные системы — риск ошибки практически нулевой.',
    'sort.counterLabel': 'заказов в сутки обрабатывает логистика',
    'sort.step1': 'Сканирование',
    'sort.step2': 'Проверка качества',
    'sort.step3': 'Доупаковка хрупкого',
    'sort.lab': 'Экспертная лаборатория находит и убирает подделки до того, как они доедут до вас.',

    'pick.kicker': '07 — Пункт выдачи',
    'pick.title': 'Ближе, чем<br>кажется',
    'pick.f1': 'Утро. Пункт выдачи ещё закрыт.',
    'pick.f2': 'Перевозчик привозит заказы. Доставка — за наш счёт.',
    'pick.f3': 'Коробки на полках, вам приходит уведомление.',
    'pick.f4': 'Вы забираете деталь. Не подошла — вернём деньги.',
    'pick.s1': 'У перевозчика',
    'pick.s2': 'У перевозчика',
    'pick.s3': 'Готов к выдаче',
    'pick.s4': 'Получен',
    'pick.clockLabel': 'Работаем круглосуточно',
    'pick.ph1': 'pickup-01.webp — фасад ПВЗ, раннее утро',
    'pick.ph2': 'pickup-02.webp — тот же ракурс, фургон у входа',
    'pick.ph3': 'pickup-03.webp — тот же ракурс, свет внутри, полки',
    'pick.ph4': 'pickup-04.webp — тот же ракурс, клиент с коробкой',

    'num.kicker': '08 — Масштаб',
    'num.title': 'Сделано<br>для больших<br>расстояний',
    'num.n1': 'пунктов выдачи',
    'num.n2': 'городов России и СНГ',
    'num.n3': 'товаров в каталоге',
    'num.n4': 'доставка до пункта выдачи',
    'num.unit3': 'млн',
    'num.unit4': '₽',
    'num.ph1': 'cutout-forklift.webp — погрузчик, вырезанный PNG',
    'num.ph2': 'cutout-truck.webp — тягач с контейнером',
    'num.ph3': 'cutout-box.webp — коробка Emex',

    'svc.kicker': '09 — Кому везём',
    'svc.title': 'Одна логистика —<br>четыре сценария',
    'svc.1.title': 'Автовладельцам',
    'svc.1.text': 'Подберём деталь в чате по лучшей цене и привезём в пункт выдачи рядом с домом.',
    'svc.2.title': 'Профессионалам',
    'svc.2.text': 'Быстрый поиск с подсказками по номерам деталей и VIN. Статус каждой позиции — онлайн.',
    'svc.3.title': 'Поставщикам',
    'svc.3.text': 'Шире рынок сбыта: ваши товары доезжают до покупателей по всей России и СНГ. Решения — на основе аналитики.',
    'svc.4.title': 'Оптовикам и СТО',
    'svc.4.text': 'Надёжные поставщики и партии любых товаров — одним заказом и одной доставкой.',

    'trust.1.t': 'Всегда бесплатная доставка',
    'trust.1.d': 'Привозим автотовары в пункты выдачи за свой счёт.',
    'trust.2.t': 'Бесплатные возвраты',
    'trust.2.d': 'Не подошло — вернём деньги без разговоров. Сохраните упаковку со стикером.',
    'trust.3.t': 'Контроль и автоматизация',
    'trust.3.d': 'Автоматическая сортировка и экспертная лаборатория против подделок.',

    'cta.title': 'Деталь<br>на другом<br><em>конце света?</em>',
    'cta.sub': 'Найдём, проверим и привезём к вам. Остальное — наша работа.',
    'cta.btn': 'Найти запчасть',
    'cta.btn2': 'Стать поставщиком',

    'foot.concept': 'Концепт. Неофициальный сайт',
    'foot.note': 'Цифры — со страницы emex.ru/about. [ЦИФРА] — данные, которые нужно подтвердить. Доставку заказов, по данным emex.ru, выполняет компания HWC.',
  },

  en: {
    'meta.title': 'Emex — the journey of a part. Concept',

    'nav.route': 'Route',
    'nav.sort': 'Sorting',
    'nav.pickup': 'Pickup',
    'nav.numbers': 'Numbers',
    'nav.services': 'Who',
    'nav.cta': 'Find a part',

    'pre.label': 'Loading the route',

    'hero.kicker': 'Auto parts logistics',
    'hero.title': 'Auto parts on time<br>at wholesale prices',
    'hero.sub': 'Any part, from any point on the map, to a pickup point near you. Scroll to follow a single box.',
    'hero.scroll': 'Scroll',
    'hero.note': 'X marks the destination',

    'route.hudLabel': 'Tracking',
    'route.s1.title': 'Car plant',
    'route.s1.text': 'A crate of parts leaves the plant yard. A tower crane swings round and sets it down in the loading zone by the quay.',
    'route.s1.status': 'At supplier',
    'route.s2.title': 'Loading',
    'route.s2.text': 'A forklift drives the crate into the container, doors sealed. A gantry crane lifts the container on board.',
    'route.s2.status': 'In transit',
    'route.s3.title': 'By sea',
    'route.s3.text': 'The ship heads out to sea. The bigger the scale, the faster the journey: [NUMBER] days in transit.',
    'route.s3.status': 'In transit',
    'route.s4.title': 'Port of arrival',
    'route.s4.text': 'The crane lifts the container off the ship onto a truck. No manual reloading.',
    'route.s4.status': 'In transit',
    'route.s5.title': 'Highway',
    'route.s5.text': 'The truck drives to the warehouse: [NUMBER] km without reloading. The wheels count kilometres, you see the status.',
    'route.s5.status': 'In transit',
    'route.s6.title': 'Warehouse',
    'route.s6.text': 'The truck is at the warehouse. The doors open — the crate is here, in the same packaging it left the plant in.',
    'route.s6.status': 'Sorting',
    'route.ticker': 'Parts catalogue • Service parts • Motor oils • Batteries • Tyres • Wheels • Lights • Wiper blades • ',
    'route.nodes': 'Plant|Loading|Sea|Port|Highway|Warehouse',

    'sort.kicker': '06 — Sorting',
    'sort.title': 'Sorting<br>without the<br>human factor',
    'sort.text': 'Automated systems run sorting and delivery — the risk of error is close to zero.',
    'sort.counterLabel': 'orders a day handled by logistics',
    'sort.step1': 'Scanning',
    'sort.step2': 'Quality check',
    'sort.step3': 'Extra packing for fragile',
    'sort.lab': 'An expert lab finds and removes counterfeits before they ever reach you.',

    'pick.kicker': '07 — Pickup point',
    'pick.title': 'Closer than<br>you think',
    'pick.f1': 'Morning. The pickup point is still closed.',
    'pick.f2': 'The carrier drops off orders. Delivery is on us.',
    'pick.f3': 'Boxes on the shelves, you get a notification.',
    'pick.f4': 'You collect the part. Doesn’t fit — money back.',
    'pick.s1': 'With carrier',
    'pick.s2': 'With carrier',
    'pick.s3': 'Ready for pickup',
    'pick.s4': 'Collected',
    'pick.clockLabel': 'We work around the clock',
    'pick.ph1': 'pickup-01.webp — pickup point facade, early morning',
    'pick.ph2': 'pickup-02.webp — same angle, van at the door',
    'pick.ph3': 'pickup-03.webp — same angle, lights on, shelves',
    'pick.ph4': 'pickup-04.webp — same angle, customer with the box',

    'num.kicker': '08 — Scale',
    'num.title': 'Built for<br>long<br>distances',
    'num.n1': 'pickup points',
    'num.n2': 'cities in Russia & CIS',
    'num.n3': 'products in the catalogue',
    'num.n4': 'delivery to a pickup point',
    'num.unit3': 'M',
    'num.unit4': '₽',
    'num.ph1': 'cutout-forklift.webp — forklift, cut-out PNG',
    'num.ph2': 'cutout-truck.webp — truck with container',
    'num.ph3': 'cutout-box.webp — Emex box',

    'svc.kicker': '09 — Who we deliver for',
    'svc.title': 'One logistics —<br>four scenarios',
    'svc.1.title': 'Car owners',
    'svc.1.text': 'We pick the right part in chat at the best price and bring it to a pickup point near home.',
    'svc.2.title': 'Professionals',
    'svc.2.text': 'Fast search with hints by part number and VIN. Live status for every line.',
    'svc.3.title': 'Suppliers',
    'svc.3.text': 'A wider market: your goods reach buyers across Russia and the CIS. Decisions backed by analytics.',
    'svc.4.title': 'Wholesale & workshops',
    'svc.4.text': 'Reliable suppliers and batches of any goods — in one order and one delivery.',

    'trust.1.t': 'Delivery is always free',
    'trust.1.d': 'We bring auto goods to pickup points at our own cost.',
    'trust.2.t': 'Free returns',
    'trust.2.d': 'Doesn’t fit — money back, no questions. Keep the packaging with the sticker.',
    'trust.3.t': 'Control & automation',
    'trust.3.d': 'Automated sorting and an expert lab against counterfeits.',

    'cta.title': 'A part on<br>the other side<br><em>of the world?</em>',
    'cta.sub': 'We find it, check it and bring it to you. The rest is our job.',
    'cta.btn': 'Find a part',
    'cta.btn2': 'Become a supplier',

    'foot.concept': 'Concept. Unofficial website',
    'foot.note': 'Figures are taken from emex.ru/about. [NUMBER] marks data that needs confirming. According to emex.ru, orders are delivered by HWC.',
  },
};

/* ---------- механика переключения языка (править не нужно) ---------- */

const listeners = new Set();
let current = localStorage.getItem('emex-lang') || (navigator.language?.startsWith('ru') ? 'ru' : 'en');
if (!TEXTS[current]) current = 'ru';

export const t = (key) => TEXTS[current][key] ?? TEXTS.ru[key] ?? key;
export const getLang = () => current;
export const onLangChange = (fn) => listeners.add(fn);

export function applyLang(lang = current) {
  current = lang;
  localStorage.setItem('emex-lang', lang);
  document.documentElement.lang = lang;
  document.title = t('meta.title');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-lang-btn]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.langBtn === lang);
  });
  listeners.forEach((fn) => fn(lang));
}
