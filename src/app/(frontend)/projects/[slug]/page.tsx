import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Code2, ExternalLink } from "lucide-react";
import { ArtifactBlock } from "@/components/artifact-block";
import { BrowserFrame, CoverArt, PhoneFrame } from "@/components/device-frames";
import { getProject, getProjects } from "@/lib/content";
import { isPortrait, projectCover, projectScreens } from "@/lib/project-cover";
import { platformLabel, projectGroups, projectGroupsOf, stageInfo } from "@/lib/project-taxonomy";
import { getProjectVariants, type ProjectVariant } from "@/lib/project-variants";
import type { ProjectScreen } from "@/lib/types";
import styles from "./case.module.css";

export const revalidate = 0;

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return {
    title: project.title, description: project.excerpt,
    alternates: { canonical: `/projects/${encodeURIComponent(project.slug)}` },
    openGraph: { title: project.title, description: project.excerpt, type: "article", locale: "ru_RU" },
    twitter: { card: "summary", title: project.title, description: project.excerpt },
  };
}

function projectHref(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`;
}

function ScreenFigure({ screen, phone }: { screen: ProjectScreen; phone: boolean }) {
  const Frame = phone ? PhoneFrame : BrowserFrame;
  return (
    <figure className={styles.figure}>
      <a href={screen.url} aria-label={`Открыть изображение: ${screen.alt}`}>
        <Frame screen={screen} />
      </a>
      {(screen.caption || screen.description) && (
        <figcaption>
          {screen.caption && <strong>{screen.caption}</strong>}
          {screen.description && <span>{screen.description}</span>}
        </figcaption>
      )}
    </figure>
  );
}

function ScreenGrid({ screens }: { screens: ProjectScreen[] }) {
  const groups = [
    { key: "phones", phone: true, items: screens.filter(isPortrait) },
    { key: "desktop", phone: false, items: screens.filter((screen) => !isPortrait(screen)) },
  ]
    .filter((item) => item.items.length)
    .sort((a, b) => screens.indexOf(a.items[0]) - screens.indexOf(b.items[0]));

  return groups.map((item) => (
    <div key={item.key} className={item.phone ? styles.phoneGrid : styles.desktopGrid}>
      {item.items.map((screen) => <ScreenFigure key={screen.id} screen={screen} phone={item.phone} />)}
    </div>
  ));
}

function Description({ text, collapsed, closedLabel = "Развернуть описание" }: { text: string; collapsed: boolean; closedLabel?: string }) {
  if (!collapsed) return <p className={styles.description}>{text}</p>;
  return (
    <details className={styles.details}>
      <summary>
        <span className={styles.closed}>{closedLabel}</span>
        <span className={styles.open}>Свернуть описание</span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <p className={styles.description}>{text}</p>
    </details>
  );
}

function VariantSection({ variant, primary }: { variant: ProjectVariant; primary: boolean }) {
  const titleId = `${variant.id}-title`;
  return (
    <section className={styles.slot} id={variant.id} aria-labelledby={titleId}>
      <h2>{variant.label}</h2>
      <div className={styles.variantHead}>
        <div>
          <h3 id={titleId}>{variant.title}</h3>
          <p>{variant.summary}</p>
          <ul className={styles.variantStack} aria-label="Стек">
            {variant.skills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
        </div>
        <a className={`${styles.button} ${primary ? styles.primary : ""}`} href={variant.demoUrl} rel="noreferrer" target="_blank">
          <ExternalLink size={16} aria-hidden="true" /> Открыть демо
        </a>
      </div>
      {variant.screens.length > 0 && <ScreenGrid screens={variant.screens} />}
      {variant.description && (
        <div className={styles.variantMore}>
          <Description text={variant.description} collapsed closedLabel="Как сделано" />
        </div>
      )}
    </section>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  const stage = stageInfo(project.stage);
  const cover = projectCover(project);
  const group = projectGroups.find((item) => item.value === projectGroupsOf(project.platforms)[0]);
  const variants = getProjectVariants(project);
  const hasVariants = variants.length > 0;
  const screens = hasVariants ? [] : projectScreens(project);
  const description = hasVariants ? undefined : project.description;

  const story = [
    { key: "problem", title: "Задача", text: project.problem },
    { key: "solution", title: "Решение", text: project.solution },
    { key: "role", title: "Моя роль", text: project.role },
  ].filter((item) => item.text);

  const sections = [
    { id: "story", label: "Задача и решение", show: story.length > 0 },
    ...variants.map((variant) => ({ id: variant.id, label: variant.label, show: true })),
    { id: "screens", label: "Экраны", show: screens.length > 0 },
    { id: "artifacts", label: "Артефакты", show: project.artifacts.length > 0 },
    { id: "details", label: "Подробнее", show: Boolean(description) },
  ].filter((item) => item.show);

  const index = projects.findIndex((item) => item.slug === project.slug);
  const previous = index > 0 ? projects[index - 1] : undefined;
  const next = index >= 0 ? projects[index + 1] : undefined;

  return (
    <article className={`section-shell ${styles.page}`} style={{ "--project-accent": project.accent } as React.CSSProperties}>
      <nav className={styles.crumbs} aria-label="Навигация">
        <Link href="/projects"><ArrowLeft size={15} aria-hidden="true" /> Проекты</Link>
        {group && <><span aria-hidden="true">/</span><Link href={`/projects#${group.value}`}>{group.label}</Link></>}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{project.title}</span>
      </nav>

      <div className={styles.case}>
        <header className={`${styles.hero} ${cover ? "" : styles.heroSolo}`}>
          <div>
            <div className={styles.meta}>
              {project.platforms.map((platform) => <span className={styles.pill} key={platform}>{platformLabel(platform)}</span>)}
              <span className={`${styles.status} ${styles[stage.tone]}`}>{stage.label} · {project.year}</span>
            </div>
            <h1>{project.title}</h1>
            <p className={styles.lead}>{project.excerpt}</p>
            {hasVariants ? (
              <div className={styles.buttons}>
                {variants.map((variant, variantIndex) => (
                  <a key={variant.id} className={`${styles.button} ${variantIndex === 0 ? styles.primary : ""}`} href={variant.demoUrl} rel="noreferrer" target="_blank">
                    <ExternalLink size={16} aria-hidden="true" /> {variant.label}
                  </a>
                ))}
              </div>
            ) : (project.demoUrl || project.repoUrl) && (
              <div className={styles.buttons}>
                {project.demoUrl && (
                  <a className={`${styles.button} ${styles.primary}`} href={project.demoUrl} rel="noreferrer" target="_blank">
                    <ExternalLink size={16} aria-hidden="true" /> Открыть демо
                  </a>
                )}
                {project.repoUrl && (
                  <a className={styles.button} href={project.repoUrl} rel="noreferrer" target="_blank">
                    <Code2 size={16} aria-hidden="true" /> GitHub
                  </a>
                )}
              </div>
            )}
            {project.isDemo && (
              <p className={styles.notice}>Пет-проект: создан для портфолио и показывает подход к работе, а не коммерческий опыт</p>
            )}
          </div>
          {cover && <CoverArt cover={cover} className={styles.heroCover} />}
        </header>

        {sections.length > 1 && (
          <nav className={styles.toc} aria-label="Разделы кейса">
            {sections.map((section) => <a key={section.id} href={`#${section.id}`}>{section.label}</a>)}
          </nav>
        )}

        <dl className={styles.facts}>
          <div><dt>Платформы</dt><dd>{project.platforms.map(platformLabel).join(", ") || "—"}</dd></div>
          <div><dt>Статус</dt><dd>{stage.label}</dd></div>
          <div><dt>Год</dt><dd>{project.year}</dd></div>
          <div><dt>Стек</dt><dd>{project.skills.join(", ") || "—"}</dd></div>
        </dl>

        {story.length > 0 && (
          <section className={styles.slot} id="story" aria-labelledby="story-title">
            <h2 id="story-title">Задача и решение</h2>
            <div className={styles.story}>
              {story.map((item) => (
                <div key={item.key}><h3>{item.title}</h3><p>{item.text}</p></div>
              ))}
            </div>
          </section>
        )}

        {variants.map((variant, variantIndex) => (
          <VariantSection key={variant.id} variant={variant} primary={variantIndex === 0} />
        ))}

        {screens.length > 0 && (
          <section className={styles.slot} id="screens" aria-labelledby="screens-title">
            <h2 id="screens-title">Экраны</h2>
            <ScreenGrid screens={screens} />
          </section>
        )}

        {project.artifacts.length > 0 && (
          <section className={`${styles.slot} ${styles.artifacts}`} id="artifacts" aria-labelledby="artifacts-title">
            <h2 id="artifacts-title">Артефакты</h2>
            {project.artifacts.map((artifact, artifactIndex) => (
              <ArtifactBlock key={artifact._key} artifact={artifact} index={artifactIndex} />
            ))}
          </section>
        )}

        {description && (
          <section className={styles.slot} id="details" aria-labelledby="details-title">
            <h2 id="details-title">Подробнее</h2>
            <Description text={description} collapsed={Boolean(project.collapseDescription)} />
          </section>
        )}

        {(previous || next) && (
          <nav className={styles.pager} aria-label="Соседние проекты">
            {previous ? (
              <Link href={projectHref(previous.slug)}>
                <small><ArrowLeft size={13} aria-hidden="true" /> Предыдущий</small><strong>{previous.title}</strong>
              </Link>
            ) : <span />}
            {next ? (
              <Link className={styles.nextLink} href={projectHref(next.slug)}>
                <small>Следующий <ArrowRight size={13} aria-hidden="true" /></small><strong>{next.title}</strong>
              </Link>
            ) : <span />}
          </nav>
        )}
      </div>
    </article>
  );
}
