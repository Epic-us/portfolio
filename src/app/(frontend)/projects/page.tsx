import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectShowcase } from "@/components/project-showcase";
import { getProjects } from "@/lib/content";
import styles from "./projects.module.css";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Проекты",
  alternates: { canonical: "/projects" },
  description: "Веб-сервисы, мобильные приложения и инфраструктура для их работы",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <section className="section-shell listing-page">
      <div className="listing-intro">
        <h1>Проекты</h1>
      </div>
      {projects.length > 1 && (
        <nav className={styles.index} aria-label="Перейти к проекту">
          <ul>
            {projects.map((project) => (
              <li key={project._id}><a href={`#${encodeURIComponent(project.slug)}`}>{project.title}</a></li>
            ))}
          </ul>
        </nav>
      )}
      {projects.length === 0 && <p>Пока нет опубликованных проектов</p>}
      <div className={styles.projects}>
        {projects.map((project) => (
          <article className={styles.project} key={project._id} id={project.slug}>
            <header className={styles.header}>
              <div>
                <p className="eyebrow">{project.eyebrow} · {project.year}</p>
                <h2>{project.title}</h2>
                <p className={styles.excerpt}>{project.excerpt}</p>
                {project.skills.length > 0 && <p className={styles.stack}>{project.skills.join(" · ")}</p>}
              </div>
              <Link className="text-link" href={`/projects/${encodeURIComponent(project.slug)}`}>
                Открыть кейс <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </header>
            <ProjectShowcase
              description={project.description}
              collapseDescription={project.collapseDescription}
              previewScreens={project.previewScreens}
              screens={project.screens}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
