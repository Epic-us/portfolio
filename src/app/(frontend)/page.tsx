import Link from "next/link";
import { Activity, ArrowDown, ArrowRight, Braces, ListChecks, Workflow } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { getProjects, getSiteProfile } from "@/lib/content";

export const revalidate = 0;
export const metadata = { alternates: { canonical: "/" } };

const workflowSteps = [
  {
    icon: Workflow,
    title: "Задача и сценарий",
    text: "Что нужно пользователю и что войдёт в первую версию",
  },
  {
    icon: Braces,
    title: "Разработка с AI",
    text: "Интерфейс, бизнес-логика и интеграции в рабочей версии",
  },
  {
    icon: ListChecks,
    title: "Проверка продукта",
    text: "Основной сценарий, ошибки и повторные действия",
  },
  {
    icon: Activity,
    title: "Запуск и поддержка",
    text: "Развёртывание, обновления, мониторинг и резервные копии",
  },
];

export default async function HomePage() {
  const [allProjects, profile] = await Promise.all([getProjects(), getSiteProfile()]);
  const featuredProjects = allProjects.filter((project) => project.featured);
  const projects = (featuredProjects.length ? featuredProjects : allProjects).slice(0, 3);
  const contactUrl = profile.email ? `mailto:${profile.email}` : profile.telegramUrl ?? profile.linkedinUrl;

  return (
    <>
      <section className="hero section-shell">
        <div className="hero-kicker">
          <span className="status-dot" /> {profile.availability}
        </div>
        <div className="hero-layout">
          <div>
            <p className="eyebrow">{profile.professionalTitle}</p>
            <h1>
              От идеи до запуска <span>на своей инфраструктуре</span>
            </h1>
          </div>
          <div className="hero-aside">
            <p>{profile.about}</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/projects">
                Смотреть проекты <ArrowRight size={17} />
              </Link>
              <a className="button button-secondary" href="#about">
                Workflow <ArrowDown size={17} />
              </a>
              {profile.resumeUrl && <a className="text-link" href={profile.resumeUrl} target="_blank" rel="noreferrer">Резюме <ArrowRight size={17} /></a>}
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell section-block" id="projects">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Избранные кейсы</p>
            <h2>Продукты и проекты</h2>
          </div>
          <Link className="text-link" href="/projects">
            Все проекты <ArrowRight size={16} />
          </Link>
        </div>
        <div className="projects-grid">
          {projects.length === 0 && <p>Пока нет опубликованных проектов</p>}
          {projects.map((project, index) => (
            <ProjectCard key={project._id} project={project} index={index} />
          ))}
        </div>
      </section>

      <section className="section-shell section-block" id="about" aria-labelledby="work-heading">
        <div className="section-heading about-heading">
          <div>
            <p className="eyebrow">Workflow</p>
            <h2 id="work-heading">От задачи до <span>работающего продукта</span></h2>
          </div>
          <p>
            На старте проекта прорабатываются архитектура и roadmap. В инструкциях для AI-агентов
            фиксируются правила работы, ограничения и требования безопасности. Runbook описывает
            порядок развёртывания
          </p>
        </div>
        <div className="competency-grid">
          {workflowSteps.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="competency-card">
              <div className="competency-number" aria-hidden="true">0{index + 1}</div>
              <Icon size={25} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell contact-band" id="contact">
        <div>
          <p className="eyebrow">Следующий шаг</p>
          <h2>{contactUrl ? "Обсудим задачу?" : "Посмотреть работы"}</h2>
        </div>
        <a className="button button-light" href={contactUrl ?? "/projects"}>
          {contactUrl ? "Написать мне" : "Открыть проекты"} <ArrowRight size={17} />
        </a>
      </section>
    </>
  );
}
