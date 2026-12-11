import Image from "next/image";
import { ChevronDown } from "lucide-react";
import type { PortfolioProject, ProjectScreen } from "@/lib/types";
import styles from "./project-showcase.module.css";

type ShowcaseContent = Pick<PortfolioProject, "description" | "collapseDescription" | "previewScreens" | "screens">;

export function ProjectShowcase({ description, collapseDescription, previewScreens, screens }: ShowcaseContent) {
  const hasPreview = Boolean(previewScreens?.length);
  if (!description && !screens?.length && !hasPreview) return null;

  const descriptionText = description && <p className={styles.description}>{description}</p>;
  const showDisclosure = hasPreview ? Boolean(description || screens?.length) : Boolean(description && collapseDescription);

  return (
    <div className={styles.showcase}>
      <ScreenGallery screens={previewScreens} label="Основные экраны проекта" />
      {showDisclosure ? (
        <details className={styles.disclosure}>
          <summary>
            <span className={styles.closedLabel}>Развернуть описание</span>
            <span className={styles.openLabel}>Свернуть описание</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          {descriptionText}
          {hasPreview && <ScreenGallery screens={screens} />}
        </details>
      ) : descriptionText}
      {!hasPreview && <ScreenGallery screens={screens} />}
    </div>
  );
}

function ScreenGallery({ screens, label = "Экраны проекта" }: { screens?: readonly ProjectScreen[]; label?: string }) {
  if (!screens?.length) return null;

  return (
    <ul className={styles.gallery} aria-label={label}>
      {screens.map((screen) => (
        <li key={screen.id} className={styles[screen.size]}>
          <figure className={styles.screen}>
            <a className={styles.imageLink} href={screen.url} aria-label={`Открыть изображение: ${screen.alt}`}>
              <Image src={screen.url} alt={screen.alt} width={screen.width} height={screen.height} unoptimized />
            </a>
            {(screen.caption || screen.description) && (
              <figcaption className={styles.caption}>
                {screen.caption && <strong>{screen.caption}</strong>}
                {screen.description && <p>{screen.description}</p>}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}
