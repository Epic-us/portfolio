"use client";

import Link from "next/link";
import { useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";
import { CoverArt } from "@/components/device-frames";
import type { ProjectCover } from "@/lib/project-cover";
import { platformLabel, projectGroups, stageInfo, type ProjectGroup, type ProjectPlatform, type ProjectStage } from "@/lib/project-taxonomy";
import styles from "./project-catalog.module.css";

export interface CatalogProject {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  accent: string;
  stage: ProjectStage;
  platforms: ProjectPlatform[];
  groups: ProjectGroup[];
  stack: string[];
  cover: ProjectCover | null;
}

type Filter = "all" | ProjectGroup;

const tabs: { value: Filter; label: string }[] = [{ value: "all", label: "Все" }, ...projectGroups];
const tabEvent = "project-catalog-tab";
const STACK_LIMIT = 3;

function readFilter(): Filter {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  return tabs.some((tab) => tab.value === hash) ? (hash as Filter) : "all";
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(tabEvent, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(tabEvent, onChange);
  };
}

function selectFilter(filter: Filter) {
  const url = filter === "all" ? window.location.pathname + window.location.search : `#${filter}`;
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(tabEvent));
}

function projectHref(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`;
}

function initials(title: string) {
  const words = title.split(/\s+/).filter(Boolean);
  if (words.length > 1) return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  const capitals = title.match(/\p{Lu}/gu) ?? [];
  return (capitals.length > 1 ? capitals.join("") : title).slice(0, 2).toUpperCase();
}

function Meta({ project }: { project: CatalogProject }) {
  const stage = stageInfo(project.stage);
  return (
    <div className={styles.meta}>
      {project.platforms.map((platform) => <span className={styles.pill} key={platform}>{platformLabel(platform)}</span>)}
      <span className={`${styles.status} ${styles[stage.tone]}`}>{stage.label}</span>
    </div>
  );
}

function Stack({ items }: { items: string[] }) {
  if (!items.length) return <div className={styles.stack} />;
  const rest = items.length - STACK_LIMIT;
  return (
    <div className={styles.stack}>
      {items.slice(0, STACK_LIMIT).map((item) => <span key={item}>{item}</span>)}
      {rest > 0 && <span title={items.slice(STACK_LIMIT).join(", ")}>+{rest}</span>}
    </div>
  );
}

const Arrow = () => <span className={styles.go} aria-hidden="true"><ArrowRight size={16} /></span>;

export function ProjectCatalog({ projects }: { projects: CatalogProject[] }) {
  const filter = useSyncExternalStore<Filter>(subscribe, readFilter, () => "all");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visible = projects.filter((project) => filter === "all" || project.groups.includes(filter));
  const cards = visible.filter((project) => project.cover);
  const rows = visible.filter((project) => !project.cover);
  const counts = new Map(tabs.map((tab) => [
    tab.value,
    tab.value === "all" ? projects.length : projects.filter((project) => project.groups.includes(tab.value as ProjectGroup)).length,
  ]));

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + tabs.length) % tabs.length;
    selectFilter(tabs[next].value);
    tabRefs.current[next]?.focus();
  }

  return (
    <>
      <div className={styles.tabbar}>
        <div className={styles.tabs} role="tablist" aria-label="Тип проекта">
          {tabs.map((tab, index) => {
            const selected = tab.value === filter;
            return (
              <button
                key={tab.value}
                ref={(element) => { tabRefs.current[index] = element; }}
                type="button"
                role="tab"
                id={`projects-tab-${tab.value}`}
                aria-selected={selected}
                aria-controls="projects-catalog"
                tabIndex={selected ? 0 : -1}
                onClick={() => selectFilter(tab.value)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {tab.label} <span className={styles.count}>{counts.get(tab.value)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div id="projects-catalog" role="tabpanel" aria-labelledby={`projects-tab-${filter}`}>
        {cards.length > 0 && (
          <ul className={styles.grid}>
            {cards.map((project) => (
              <li key={project.id} id={project.slug}>
                <Link
                  className={styles.card}
                  href={projectHref(project.slug)}
                  style={{ "--project-accent": project.accent } as React.CSSProperties}
                >
                  {project.cover && <CoverArt cover={project.cover} className={styles.cover} />}
                  <div className={styles.body}>
                    <Meta project={project} />
                    <h2>{project.title}</h2>
                    <p className={styles.excerpt}>{project.excerpt}</p>
                    <div className={styles.foot}><Stack items={project.stack} /><Arrow /></div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {rows.length > 0 && (
          <section className={styles.more} aria-labelledby="projects-more">
            <h2 id="projects-more">{cards.length ? "Ещё проекты" : "Проекты"}</h2>
            <p>В разработке или пока без экранов</p>
            <ul className={styles.rows}>
              {rows.map((project) => (
                <li key={project.id} id={project.slug}>
                  <Link
                    className={styles.row}
                    href={projectHref(project.slug)}
                    style={{ "--project-accent": project.accent } as React.CSSProperties}
                  >
                    <span className={styles.mono} aria-hidden="true">{initials(project.title)}</span>
                    <strong>{project.title}</strong>
                    <span className={styles.rowExcerpt}>{project.excerpt}</span>
                    <Meta project={project} />
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!visible.length && <p className={styles.empty}>В этом разделе пока нет проектов</p>}
      </div>
    </>
  );
}
