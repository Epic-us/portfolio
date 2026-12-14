import type { StaticImageData } from "next/image";
import type { PortfolioProject, ProjectScreen } from "@/lib/types";
import emex1Hero from "../../.design/projects-2026-preview/assets/emex1-hero.webp";
import emex1Container from "../../.design/projects-2026-preview/assets/emex1-container.webp";
import emex1Ship from "../../.design/projects-2026-preview/assets/emex1-ship.webp";
import emex1Truck from "../../.design/projects-2026-preview/assets/emex1-truck.webp";
import emex1Conveyor from "../../.design/projects-2026-preview/assets/emex1-conveyor.webp";
import emex1Pickup from "../../.design/projects-2026-preview/assets/emex1-pickup.webp";

/** Отдельная версия внутри одного кейса: своё демо, стек, экраны и описание. */
export interface ProjectVariant {
  id: string;
  label: string;
  title: string;
  summary: string;
  demoUrl: string;
  skills: string[];
  screens: ProjectScreen[];
  description?: string;
}

function screen(image: StaticImageData, data: Omit<ProjectScreen, "url" | "width" | "height" | "size">): ProjectScreen {
  return { ...data, url: image.src, width: image.width, height: image.height, size: "wide" };
}

const emex1Screens: ProjectScreen[] = [
  screen(emex1Hero, {
    id: "emex1-hero",
    alt: "Первый экран: заголовок «Путь детали» и жёлтый контейнер EMEX на тросах крана",
    caption: "Первый экран",
    description: "Историю можно листать или запустить как ролик на полторы минуты",
  }),
  screen(emex1Container, {
    id: "emex1-container",
    alt: "Открытый контейнер у причала, погрузчик подвозит поддон с коробками, внизу панель операции",
    caption: "Погрузка в порту",
    description: "Нижняя панель показывает текущую операцию, высоту груза и состояние замков",
  }),
  screen(emex1Ship, {
    id: "emex1-ship",
    alt: "Контейнер EMEX на борту судна отходит от причала",
    caption: "Отход от причала",
    description: "Контейнеровоз выходит из Амстердама, дальше маршрут продолжается на карте",
  }),
  screen(emex1Truck, {
    id: "emex1-truck",
    alt: "Тягач с жёлтым контейнером едет от порта к складу",
    caption: "Доставка на склад",
  }),
  screen(emex1Conveyor, {
    id: "emex1-conveyor",
    alt: "Захват ставит коробку EMEX с поддона на роликовый конвейер, рядом погрузчик",
    caption: "Сортировка",
    description: "Стрелки на панели перематывают историю по отдельным операциям, их 24",
  }),
  screen(emex1Pickup, {
    id: "emex1-pickup",
    alt: "Сотрудник пункта выдачи передаёт покупателю жёлтую коробку EMEX",
    caption: "Пункт выдачи",
    description: "Финал снят фотографиями: заказ выдают, покупатель открывает коробку",
  }),
];

const emex1Description = [
  "История из 12 глав\nОдин тормозной диск проходит весь путь: погрузка в порту Амстердама, море до Петербурга, трасса до склада в Москве, сортировка и пункт выдачи. Главы листаются колесом или свайпом, переключаются стрелками и с клавиатуры, а кнопка «Смотреть ролик» проигрывает всё подряд",
  "Операции вместо слайдов\nПанель внизу показывает одну из 24 операций: что делает кран или погрузчик, высоту груза, замки, номер контейнера. Подписи этапов повторяют статусы, которые покупатель видит в трекинге",
  "Лёгкий стек\nТехника и груз — одна сцена Three.js, маршрут — карта на canvas, финал — фотографии. Three.js и шрифты лежат рядом со страницей, сборки и CDN нет. Если браузер теряет WebGL, вместо 3D включается видеоверсия. Тексты RU/EN в одном словаре",
  "Это неофициальный концепт: цифры взяты с открытой страницы компании, логотип не копировался",
].join("\n\n");

/** Для emex на странице кейса показываются две версии прототипа: новая и прежняя. */
export function getProjectVariants(project: PortfolioProject): ProjectVariant[] {
  if (project.slug !== "emex") return [];
  return [
    {
      id: "version-1",
      label: "Версия 1",
      title: "Путь детали — история по главам",
      summary: "Полноэкранная история вместо длинного лендинга: 12 глав от порта до пункта выдачи, листается как слайды или смотрится как ролик",
      demoUrl: "/emex1",
      skills: ["Three.js", "Canvas", "JavaScript"],
      screens: emex1Screens,
      description: emex1Description,
    },
    {
      id: "version-2",
      label: "Версия 2",
      title: "Скроллителлинг-лендинг",
      summary: "Длинная страница: прокрутка ведёт коробку через порт, море, трассу и склад, а между сценами показывает цифры компании и сценарии для клиентов",
      demoUrl: "/emex2",
      skills: project.skills,
      screens: project.screens ?? [],
      description: project.description,
    },
  ];
}

/** Обложка кейса и карточки — первый экран новой версии. */
export const emexPreviewScreens: readonly ProjectScreen[] = [emex1Screens[0]];
