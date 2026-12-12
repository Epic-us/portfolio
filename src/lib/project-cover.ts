import { projectGroupsOf } from "@/lib/project-taxonomy";
import type { PortfolioProject, ProjectScreen } from "@/lib/types";

export type ProjectCover =
  | { kind: "browser"; browser: ProjectScreen }
  | { kind: "phones"; phones: ProjectScreen[] }
  | { kind: "mixed"; browser: ProjectScreen; phone: ProjectScreen };

export function isPortrait(screen: ProjectScreen): boolean {
  return screen.height > screen.width;
}

/** Все экраны проекта без повторов: сначала основные, затем остальные. */
export function projectScreens(project: Pick<PortfolioProject, "previewScreens" | "screens">): ProjectScreen[] {
  const seen = new Set<string>();
  return [...(project.previewScreens ?? []), ...(project.screens ?? [])].filter((screen) => {
    if (seen.has(screen.url)) return false;
    seen.add(screen.url);
    return true;
  });
}

/**
 * Обложка выбирается автоматически: мобильные проекты — до трёх телефонов,
 * проекты сразу для десктопа и телефона — браузер с телефоном, остальные — браузер.
 * Без скриншотов обложки нет, и проект попадает в компактный список.
 */
export function projectCover(project: PortfolioProject): ProjectCover | null {
  const screens = projectScreens(project);
  if (!screens.length) return null;

  const groups = projectGroupsOf(project.platforms);
  const phones = screens.filter(isPortrait);
  const browser = screens.find((screen) => !isPortrait(screen));
  const isMobile = groups.includes("mobile");
  const isDesktop = groups.includes("web") || groups.includes("infra");

  if (isMobile && isDesktop && browser && phones[0]) return { kind: "mixed", browser, phone: phones[0] };
  if (isMobile && phones.length) return { kind: "phones", phones: phones.slice(0, 3) };
  if (browser) return { kind: "browser", browser };
  return { kind: "phones", phones: phones.slice(0, 3) };
}
