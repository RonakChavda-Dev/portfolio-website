import { HeroObject } from "./HeroObject";
import { heroLines } from "@/lib/content";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.backdrop} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <div className={styles.stage}>
          <div className={styles.object} data-hero>
            <HeroObject />
          </div>
          <h1 id="hero-title" className={styles.title} data-hero>
            <span className={styles.line}>Ronak</span>
            <span className={styles.line}>Chavda</span>
          </h1>
        </div>

        <div className={styles.foot} data-hero>
          <p className={styles.lead}>
            {heroLines.map((line) => (
              <span key={line} className={styles.leadLine}>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
