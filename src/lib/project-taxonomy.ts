export const projectPlatforms = [
  { value: "web", label: "Веб", group: "web" },
  { value: "telegram", label: "Telegram", group: "web" },
  { value: "windows", label: "Windows", group: "web" },
  { value: "extension", label: "Расширение браузера", group: "web" },
  { value: "android", label: "Android", group: "mobile" },
  { value: "ios", label: "iOS", group: "mobile" },
  { value: "server", label: "Сервер", group: "infra" },
  { value: "cli", label: "CLI", group: "infra" },
] as const;

export const projectStages = [
  { value: "live", label: "Запущен", tone: "live" },
  { value: "mvp", label: "MVP", tone: "mvp" },
  { value: "prototype", label: "Прототип", tone: "proto" },
  { value: "experiment", label: "Эксперимент", tone: "proto" },
  { value: "development", label: "В разработке", tone: "dev" },
] as const;

export const projectGroups = [
  { value: "web", label: "Веб и десктоп" },
  { value: "mobile", label: "Мобильные" },
  { value: "infra", label: "Инфраструктура" },
] as const;

export type ProjectPlatform = (typeof projectPlatforms)[number]["value"];
export type ProjectStage = (typeof projectStages)[number]["value"];
export type ProjectGroup = (typeof projectGroups)[number]["value"];
export type StageTone = (typeof projectStages)[number]["tone"];

export const defaultProjectStage: ProjectStage = "live";

export function platformLabel(platform: ProjectPlatform): string {
  return projectPlatforms.find((item) => item.value === platform)?.label ?? platform;
}

export function stageInfo(stage: ProjectStage) {
  const index = projectStages.findIndex((item) => item.value === stage);
  const item = projectStages[index] ?? projectStages[0];
  return { label: item.label, tone: item.tone, rank: index < 0 ? 0 : index };
}

export function projectGroupsOf(platforms: readonly ProjectPlatform[]): ProjectGroup[] {
  const groups = new Set<ProjectGroup>();
  for (const platform of platforms) {
    const group = projectPlatforms.find((item) => item.value === platform)?.group;
    if (group) groups.add(group);
  }
  return projectGroups.map((group) => group.value).filter((group) => groups.has(group));
}

export function isProjectPlatform(value: unknown): value is ProjectPlatform {
  return projectPlatforms.some((item) => item.value === value);
}

export function isProjectStage(value: unknown): value is ProjectStage {
  return projectStages.some((item) => item.value === value);
}
