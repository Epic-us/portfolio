import Link from "next/link";
import { ArrowDown, ArrowRight, Braces, Database, GitBranch, Workflow } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { getProjects, getSiteProfile } from "@/lib/content";

export const revalidate = 0;
export const metadata = { alternates: { canonical: "/" } };

const competencies = [
  {
    icon: Workflow,
    title: "Требования и процессы",
    text: "Перевожу бизнес-задачи в однозначные требования, сценарии и модели процессов.",
  },
  {
    icon: Braces,
    title: "API и интеграции",
    text: "Проектирую REST-контракты, статусы ошибок и взаимодействие между системами.",
  },
  {
    icon: Database,
    title: "Данные",
    text: "Создаю логические модели, проверяю гипотезы SQL-запросами и учитываю аудит.",
  },
  {
    icon: GitBranch,
    title: "Проверка решений",
    text: "Связываю требования с критериями приёмки, тест-кейсами и наблюдаемыми результатами.",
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
              Из хаоса требований —
              <span> в работающую систему.</span>
            </h1>
          </div>
          <div className="hero-aside">
            <p>{profile.about}</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/projects">
                Смотреть проекты <ArrowRight size={17} />
              </Link>
              <a className="button button-secondary" href="#about">
                Обо мне <ArrowDown size={17} />
              </a>
              {profile.resumeUrl && <a className="text-link" href={profile.resumeUrl} target="_blank" rel="noreferrer">Резюме <ArrowRight size={17} /></a>}
            </div>
          </div>
        </div>
        <ol className="analysis-flow" aria-label="Этапы проектирования решения">
          <li><span>01</span><strong>Бизнес-задача</strong><p>Цель, участники, ограничения</p></li>
          <li><span>02</span><strong>Требования</strong><p>Сценарии и критерии приёмки</p></li>
          <li><span>03</span><strong>Модель решения</strong><p>Процессы, данные, API</p></li>
          <li><span>04</span><strong>Проверка</strong><p>Тест-кейсы и трассировка</p></li>
        </ol>
      </section>

      <section className="section-shell section-block" id="projects">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Избранные кейсы</p>
            <h2>Решения, которые можно проверить</h2>
          </div>
          <Link className="text-link" href="/projects">
            Все проекты <ArrowRight size={16} />
          </Link>
        </div>
        <div className="projects-grid">
          {projects.length === 0 && <p>Пока нет опубликованных проектов.</p>}
          {projects.map((project, index) => (
            <ProjectCard key={project._id} project={project} index={index} />
          ))}
        </div>
      </section>

      <section className="section-shell section-block" id="about">
        <div className="section-heading about-heading">
          <div>
            <p className="eyebrow">Как я работаю</p>
            <h2>Не просто документы — связная модель решения</h2>
          </div>
          <p>
            Каждый артефакт отвечает на конкретный вопрос и связан с остальными: требование — со
            сценарием, сценарий — с API и данными, а результат — с проверкой.
          </p>
        </div>
        <div className="competency-grid">
          {competencies.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="competency-card">
              <div className="competency-number">0{index + 1}</div>
              <Icon size={25} />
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
