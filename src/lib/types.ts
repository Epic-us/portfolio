import type { ProjectPlatform, ProjectStage } from "@/lib/project-taxonomy";

export type ArtifactType =
  | "architecture"
  | "api"
  | "process"
  | "data"
  | "prototype"
  | "testing";

export interface ProjectArtifact {
  _key: string;
  type: ArtifactType;
  title: string;
  description: string;
  code?: string;
  url?: string;
}

export interface ProjectScreen {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  size: "small" | "medium" | "wide";
  caption?: string | null;
  description?: string | null;
}

export interface PortfolioProject {
  _id: string;
  title: string;
  slug: string;
  eyebrow: string;
  excerpt: string;
  description?: string;
  collapseDescription?: boolean;
  previewScreens?: readonly ProjectScreen[];
  screens?: ProjectScreen[];
  problem: string;
  solution: string;
  role: string;
  status: "draft" | "published";
  stage: ProjectStage;
  platforms: ProjectPlatform[];
  gridPosition?: number;
  featured: boolean;
  isDemo: boolean;
  skills: string[];
  repoUrl?: string;
  demoUrl?: string;
  year: string;
  accent: string;
  artifacts: ProjectArtifact[];
}

export interface GitHubRepository {
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string;
  url: string;
}

export interface SiteProfile {
  name: string;
  professionalTitle: string;
  availability: string;
  about: string;
  email?: string;
  telegramUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  socialImageUrl?: string;
  seoTitle: string;
  seoDescription: string;
}
