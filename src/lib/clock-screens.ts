import type { StaticImageData } from "next/image";
import type { ProjectScreen } from "@/lib/types";
import clockAlarm from "../../.design/projects-2026-preview/assets/clock-alarm.webp";
import clockCities from "../../.design/projects-2026-preview/assets/clock-cities.webp";
import clockTimer from "../../.design/projects-2026-preview/assets/clock-timer.webp";
import clockStopwatch from "../../.design/projects-2026-preview/assets/clock-stopwatch.webp";
import clockSleep from "../../.design/projects-2026-preview/assets/clock-sleep.webp";

function clockScreen(image: StaticImageData, screen: Omit<ProjectScreen, "url" | "width" | "height">): ProjectScreen {
  return { ...screen, url: image.src, width: image.width, height: image.height };
}

const previews = [
  clockScreen(clockAlarm, {
    id: "clock-alarm",
    alt: "Главные часы и список будильников с заданиями",
    caption: "Будильники · авторский прототип",
    size: "medium",
  }),
  clockScreen(clockCities, {
    id: "clock-cities",
    alt: "Карта часовых поясов и список времени по городам",
    caption: "Мировое время · авторский прототип",
    size: "medium",
  }),
];

const details = [
  clockScreen(clockTimer, {
    id: "clock-timer",
    alt: "Таймер «Помидор» на паузе и список готовых сценариев",
    caption: "Таймер",
    size: "small",
    description: "Задайте свой интервал или запустите готовый сценарий. «Помидор», «Погружение» и «Тренировка» чередуют рабочие интервалы и паузы.",
  }),
  clockScreen(clockStopwatch, {
    id: "clock-stopwatch",
    alt: "Секундомер на паузе со списком из четырёх кругов",
    caption: "Секундомер",
    size: "small",
    description: "Отмечайте круги без остановки счёта. Для каждого круга видны его длительность и время от старта.",
  }),
  clockScreen(clockSleep, {
    id: "clock-sleep",
    alt: "Расписание сна с временем отбоя и подъёма и включённым ровным шумом",
    caption: "Режим сна",
    size: "small",
    description: "Задайте время отбоя и подъёма, настройте напоминание и включите звуки для засыпания. Звук выключится по таймеру или при звонке будильника.",
  }),
];

export function getClockScreens(uploaded: readonly ProjectScreen[] = []) {
  function useUploaded(screen: ProjectScreen): ProjectScreen {
    const filename = `${screen.id}.webp`;
    const match = uploaded.find(({ url }) =>
      url.endsWith(`/${filename}`) || url.endsWith(`/portfolio-2026-${filename}`),
    );
    if (!match) return screen;

    return {
      ...match,
      size: screen.size,
      caption: match.caption || screen.caption,
      description: match.description || screen.description,
    };
  }

  return { previewScreens: previews.map(useUploaded), screens: details.map(useUploaded) };
}
