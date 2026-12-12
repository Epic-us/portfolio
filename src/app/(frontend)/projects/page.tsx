import type { Metadata } from "next";
import { ProjectCatalog, type CatalogProject } from "@/components/project-catalog";
import { getProjects } from "@/lib/content";
import { projectCover } from "@/lib/project-cover";
import { projectGroupsOf } from "@/lib/project-taxonomy";
import styles from "./projects.module.css";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Проекты",
  alternates: { canonical: "/projects" },
  description: "Веб-сервисы, мобильные приложения и инфраструктура для их работы",
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  const catalog: CatalogProject[] = projects.map((project) => ({
    id: project._id,
    slug: project.slug,
    title: project.title,
    excerpt: project.excerpt,
    accent: project.accent,
    stage: project.stage,
    platforms: project.platforms,
    groups: projectGroupsOf(project.platforms),
    stack: project.skills,
    cover: projectCover(project),
  }));

  return (
    <section className={`section-shell ${styles.page}`}>
      <header className={styles.intro}>
        <h1>Проекты</h1>
        <p>Веб-сервисы, мобильные приложения и инфраструктура для их работы</p>
      </header>
      {catalog.length ? <ProjectCatalog projects={catalog} /> : <p>Пока нет опубликованных проектов</p>}
    </section>
  );
}
