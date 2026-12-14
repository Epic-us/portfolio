import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { getSiteProfile } from "@/lib/content";

export async function SiteHeader() {
  const profile = await getSiteProfile();
  const contactUrl = profile.email ? `mailto:${profile.email}` : profile.telegramUrl ?? profile.linkedinUrl;

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="На главную">
        <BrandMark />
        <span className="brand-name">{profile.name}</span>
      </Link>
      <nav className="site-nav" aria-label="Основная навигация">
        <Link href="/projects">Проекты</Link>
        <a href="/emex1">Путь детали</a>
        <Link href="/#about">Workflow</Link>
        <Link className="nav-cta" href={contactUrl ?? profile.githubUrl ?? "/projects"}>
          {contactUrl ? "Связаться" : profile.githubUrl ? "GitHub" : "Все проекты"} <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}
