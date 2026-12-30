import { annotateText, assertPhrases } from "./Annotate";
import { AsciiField } from "./AsciiField";
import { HeroObject } from "./HeroObject";
import { heroLines } from "@/lib/content";
import styles from "./Hero.module.css";

// One quiet pen underline in the hero line
const heroMarks = [{ phrase: "someday", variant: "underline" as const }];
assertPhrases(heroLines, heroMarks.map((m) => m.phrase));

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.backdrop} aria-hidden="true" />
      <AsciiField />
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
                {annotateText(line, heroMarks)}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
