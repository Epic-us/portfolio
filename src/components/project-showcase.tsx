import Image from "next/image";
import { ChevronDown } from "lucide-react";
import type { PortfolioProject } from "@/lib/types";
import styles from "./project-showcase.module.css";

type ShowcaseContent = Pick<PortfolioProject, "description" | "collapseDescription" | "screens">;

export function ProjectShowcase({ description, collapseDescription, screens }: ShowcaseContent) {
  if (!description && !screens?.length) return null;

  return (
    <div className={styles.showcase}>
      {description && (collapseDescription ? (
        <details className={styles.disclosure}>
          <summary>
            <span className={styles.closedLabel}>Развернуть описание</span>
            <span className={styles.openLabel}>Свернуть описание</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <p className={styles.description}>{description}</p>
        </details>
      ) : <p className={styles.description}>{description}</p>)}

      {screens && screens.length > 0 && (
        <ul className={styles.gallery} aria-label="Экраны проекта">
          {screens.map((screen) => (
            <li key={screen.id} className={styles[screen.size]}>
              <figure className={styles.screen}>
                <a className={styles.imageLink} href={screen.url} aria-label={`Открыть изображение: ${screen.alt}`}>
                  <Image
                    src={screen.url}
                    alt={screen.alt}
                    width={screen.width}
                    height={screen.height}
                    unoptimized
                  />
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
      )}
    </div>
  );
}
