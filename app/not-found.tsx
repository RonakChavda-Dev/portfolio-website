import type { Metadata } from "next";
import { FallField } from "@/components/FallField";
import { ArrowLeft } from "@/components/Icons";
import { LogoMark } from "@/components/LogoMark";
import { Motion } from "@/components/Motion";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      {/* Dark Carbon Spotlight, from OpenSourceUI (https://opensourceui.in), recoloured */}
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.spot} />
        <div className={styles.vignette} />
        <div className={styles.carbon} />
      </div>
      <header className={`container ${styles.header}`}>
        <a href="/" className={styles.logo} aria-label="Ronak Chavda, home">
          <LogoMark className={styles.mark} />
        </a>
      </header>
      <main id="main" className={`container ${styles.main}`}>
        <div className={styles.message}>
          <h1 className={styles.title} data-hero>
            <span className={styles.code}>
              <span className="dot dot--midtone" aria-hidden="true" />
              Error 404
            </span>
            <span className={styles.heading}>This page doesn&apos;t exist.</span>
          </h1>
          <p className={styles.copy} data-hero>
            The link may be broken, or the page may have moved. The home page has everything else.
          </p>
          <div data-hero>
            <a href="/" className="btn btn--primary">
              <ArrowLeft />
              Back home
            </a>
          </div>
        </div>
        <div className={styles.play} data-hero>
          <FallField />
        </div>
      </main>
      <Motion />
    </div>
  );
}
