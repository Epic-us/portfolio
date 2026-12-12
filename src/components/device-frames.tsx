import Image from "next/image";
import type { ProjectCover } from "@/lib/project-cover";
import type { ProjectScreen } from "@/lib/types";
import styles from "./device-frames.module.css";

interface FrameProps {
  screen: ProjectScreen;
  decorative?: boolean;
  className?: string;
}

function ScreenImage({ screen, decorative }: Omit<FrameProps, "className">) {
  return (
    <Image
      src={screen.url}
      alt={decorative ? "" : screen.alt}
      width={screen.width}
      height={screen.height}
      unoptimized
    />
  );
}

export function BrowserFrame({ screen, decorative, className }: FrameProps) {
  return (
    <div className={[styles.browser, className].filter(Boolean).join(" ")}>
      <div className={styles.bar} aria-hidden="true"><i /><i /><i /><span /></div>
      <ScreenImage screen={screen} decorative={decorative} />
    </div>
  );
}

export function PhoneFrame({ screen, decorative, className }: FrameProps) {
  return (
    <div className={[styles.phone, className].filter(Boolean).join(" ")}>
      <ScreenImage screen={screen} decorative={decorative} />
    </div>
  );
}

/** Обложка проекта в рамке устройства. Картинки декоративные: смысл передают подписи рядом. */
export function CoverArt({ cover, className }: { cover: ProjectCover; className?: string }) {
  return (
    <div className={[styles.cover, styles[cover.kind], className].filter(Boolean).join(" ")} aria-hidden="true">
      {cover.kind !== "phones" && <BrowserFrame screen={cover.browser} decorative className={styles.lift} />}
      {cover.kind === "phones" && (
        <div className={[styles.phoneRow, styles.lift].join(" ")}>
          {cover.phones.map((screen) => <PhoneFrame key={screen.id} screen={screen} decorative />)}
        </div>
      )}
      {cover.kind === "mixed" && <PhoneFrame screen={cover.phone} decorative className={styles.sidePhone} />}
    </div>
  );
}
