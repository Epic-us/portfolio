import config from "@payload-config";
import { getPayload } from "payload";
import { getClockScreens } from "@/lib/clock-screens";
import { emexPreviewScreens } from "@/lib/project-variants";
import { fallbackProjects } from "@/lib/fallback-data";
import { defaultProjectStage, isProjectPlatform, isProjectStage, stageInfo } from "@/lib/project-taxonomy";
import type { ArtifactType, PortfolioProject, ProjectScreen, SiteProfile } from "@/lib/types";
import type { Project } from "@/payload-types";
import chillOutStorefront from "../../.design/projects-2026-preview/assets/tgshop-chilliot-storefront.webp";
import chillOutCart from "../../.design/projects-2026-preview/assets/tgshop-chilliot-cart.webp";

const tgshopPreviewScreens: readonly ProjectScreen[] = [
  {
    id: "chill-out-storefront",
    url: chillOutStorefront.src,
    width: chillOutStorefront.width,
    height: chillOutStorefront.height,
    alt: "Главная страница Chill Out Zone с каталогом и входом через Telegram",
    caption: "Витрина Chill Out Zone · демо",
    size: "medium",
  },
  {
    id: "chill-out-cart",
    url: chillOutCart.src,
    width: chillOutCart.width,
    height: chillOutCart.height,
    alt: "Корзина с кружкой, подарочным набором и чайным набором",
    caption: "Корзина с тремя товарами",
    size: "medium",
  },
];

const fallbackProfile: SiteProfile = {
  name: "IT Portfolio",
  professionalTitle: "AI-native Product Builder",
  availability: "Открыт к проектам и предложениям",
  about:
    "Полный цикл разработки и поддержки продукта. Автоматизация развёртывания, мониторинга и резервного копирования",
  githubUrl: "https://github.com/Epic-us/portfolio",
  seoTitle: "AI-native Product Builder · IT Portfolio",
  seoDescription:
    "Веб-сервисы, мобильные приложения и инфраструктура. От идеи до запуска и поддержки",
};

function displayCopy(text: string): string {
  return text.trimEnd().replace(/(?<!\.)\.(?=[ \t]*(?:\r?\n(?:[ \t]*\r?\n|[ \t]*[-*][ \t]+)|$))/g, "");
}

function formatProjectCopy(project: PortfolioProject): PortfolioProject {
  const gallery = project.slug === "clock" ? getClockScreens(project.screens) : project;
  return {
    ...project,
    excerpt: displayCopy(project.excerpt),
    description: project.description && displayCopy(project.description),
    problem: displayCopy(project.problem),
    solution: displayCopy(project.solution),
    role: displayCopy(project.role),
    previewScreens: project.slug === "tgshop" ? tgshopPreviewScreens
      : project.slug === "emex" ? emexPreviewScreens
      : gallery.previewScreens,
    screens: gallery.screens?.map((screen) => ({
      ...screen,
      caption: screen.caption && displayCopy(screen.caption),
      description: screen.description && displayCopy(screen.description),
    })),
    artifacts: project.artifacts.map((artifact) => ({
      ...artifact,
      description: displayCopy(artifact.description),
    })),
  };
}

/** Порядок сетки: место из админки, затем статус, затем свежесть. */
export function compareProjects(a: PortfolioProject, b: PortfolioProject): number {
  const position = (project: PortfolioProject) => project.gridPosition ?? Number.POSITIVE_INFINITY;
  return (
    position(a) - position(b) ||
    stageInfo(a.stage).rank - stageInfo(b.stage).rank ||
    Number(b.year) - Number(a.year) ||
    a.title.localeCompare(b.title, "ru")
  );
}

const demoProjects = fallbackProjects.map(formatProjectCopy).sort(compareProjects);

function mapScreen(screen: NonNullable<Project["screens"]>[number], index: number): ProjectScreen | null {
  const { image } = screen;
  if (typeof image !== "object" || !image?.filename || !image.width || !image.height) return null;

  return {
    id: screen.id ?? `${image.id}-${index}`,
    url: `/api/media/file/${encodeURIComponent(image.filename)}`,
    alt: image.alt,
    width: image.width,
    height: image.height,
    size: screen.size ?? "medium",
    caption: screen.caption,
    description: screen.description,
  };
}

type PayloadArtifact = NonNullable<Project["artifacts"]>[number];

function mapProject(document: Project): PortfolioProject | null {
  if (!document.title || !document.slug || !document.eyebrow || !document.excerpt) return null;

  const caseStudy = document.caseStudy;
  return {
    _id: String(document.id),
    title: document.title,
    slug: document.slug,
    eyebrow: document.eyebrow,
    excerpt: document.excerpt,
    description: document.description?.trim() || undefined,
    collapseDescription: document.collapseDescription ?? true,
    screens: document.screens?.map(mapScreen).filter((screen) => screen !== null),
    problem: caseStudy?.problem ?? "",
    solution: caseStudy?.solution ?? "",
    role: caseStudy?.role ?? "",
    status: document._status === "draft" ? "draft" : "published",
    stage: isProjectStage(document.stage) ? document.stage : defaultProjectStage,
    platforms: (document.platforms ?? []).filter(isProjectPlatform),
    gridPosition: typeof document.gridPosition === "number" ? document.gridPosition : undefined,
    featured: Boolean(document.featured),
    isDemo: document.isDemo ?? true,
    skills: (document.skills ?? [])
      .map((skill) => (typeof skill === "object" ? skill.title : null))
      .filter((skill): skill is string => Boolean(skill)),
    repoUrl: document.repoUrl ?? undefined,
    demoUrl: document.demoUrl ?? undefined,
    year: String(document.year ?? new Date().getFullYear()),
    accent: document.accent ?? "#6ee7b7",
    artifacts: (document.artifacts ?? [])
      .filter(
        (artifact): artifact is PayloadArtifact & {
          artifactType: ArtifactType;
          title: string;
          description: string;
        } => Boolean(artifact.artifactType && artifact.title && artifact.description),
      )
      .map((artifact, index) => ({
        _key: artifact.id ?? `${document.id}-${index}`,
        type: artifact.artifactType,
        title: artifact.title,
        description: artifact.description,
        code: artifact.code ?? undefined,
        url:
          artifact.externalUrl ??
          (typeof artifact.file === "object" ? artifact.file?.url ?? undefined : undefined),
      })),
  };
}

async function loadPayload() {
  if (!process.env.DATABASE_URL) return null;
  return getPayload({ config });
}

export async function getSiteProfile(): Promise<SiteProfile> {
  try {
    const payload = await loadPayload();
    if (!payload) return fallbackProfile;

    const settings = await payload.findGlobal({
      slug: "site-settings",
      depth: 1,
      fallbackLocale: "en",
      locale: "ru",
      overrideAccess: false,
    });
    return {
      name: settings.name || fallbackProfile.name,
      professionalTitle: settings.professionalTitle || fallbackProfile.professionalTitle,
      availability: settings.availability || fallbackProfile.availability,
      about: settings.about ? displayCopy(settings.about) : fallbackProfile.about,
      email: settings.email || fallbackProfile.email,
      telegramUrl: settings.telegramUrl || undefined,
      githubUrl: settings.githubUrl || fallbackProfile.githubUrl,
      linkedinUrl: settings.linkedinUrl || undefined,
      resumeUrl: typeof settings.resume === "object" ? settings.resume?.url ?? undefined : undefined,
      socialImageUrl: typeof settings.socialImage === "object" ? settings.socialImage?.url ?? undefined : undefined,
      seoTitle: settings.seoTitle || fallbackProfile.seoTitle,
      seoDescription: settings.seoDescription || fallbackProfile.seoDescription,
    };
  } catch (error) {
    console.error("Failed to load site settings from Payload", error);
    return fallbackProfile;
  }
}

export async function getProjects(): Promise<PortfolioProject[]> {
  const payload = await loadPayload();
  if (!payload) return demoProjects;

  const { docs } = await payload.find({
    collection: "projects",
    depth: 1,
    fallbackLocale: "en",
    pagination: false,
    locale: "ru",
    overrideAccess: false,
    sort: ["-year", "id"],
    where: { _status: { equals: "published" } },
  });
  return docs
    .map(mapProject)
    .filter((project) => project !== null)
    .map(formatProjectCopy)
    .sort(compareProjects);
}

export async function getProject(slug: string): Promise<PortfolioProject | null> {
  const slugs = [slug];
  if (/%[\da-f]{2}/i.test(slug)) {
    try {
      const decoded = decodeURIComponent(slug);
      if (decoded !== slug) slugs.push(decoded);
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
    }
  }
  const payload = await loadPayload();
  if (!payload) return demoProjects.find((project) => slugs.includes(project.slug)) ?? null;

  const { docs } = await payload.find({
    collection: "projects",
    depth: 1,
    fallbackLocale: "en",
    limit: slugs.length,
    locale: "ru",
    overrideAccess: false,
    where: {
      and: [{ slug: { in: slugs } }, { _status: { equals: "published" } }],
    },
  });
  const document = docs.find((project) => project.slug === slug) ?? docs[0];
  const project = document ? mapProject(document) : null;
  return project && formatProjectCopy(project);
}
