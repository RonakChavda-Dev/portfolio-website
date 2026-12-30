import { aboutParagraphs, quote, quoteAuthor } from "@/lib/content";
import { annotateText, assertPhrases } from "./Annotate";
import styles from "./About.module.css";

/*
 * Three marks on the verbatim About text (Ronak's picks, 31 Dec 2026): an
 * error squiggle under the code that "didn't work", the turning point and the
 * cheeky ending. The characters are unchanged; the marks are decorative.
 */
const aboutMarks = [
  { phrase: "didn't work", variant: "wavy" as const },
  { phrase: "re-learn programming", variant: "highlight" as const },
  { phrase: "and, preferably, pay me for", variant: "doubleUnderline" as const },
];
assertPhrases(aboutParagraphs, aboutMarks.map((m) => m.phrase));

export function About() {
  const [greeting, ...rest] = aboutParagraphs;
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 id="about-title" className="section-title">
            About me
          </h2>
        </div>

        <div className={styles.grid}>
          <figure className={styles.portrait} data-reveal>
            <picture>
              <source
                type="image/avif"
                srcSet="/images/ronak-portrait-480.avif 480w, /images/ronak-portrait-941.avif 941w"
                sizes="(min-width: 60rem) 26rem, (min-width: 40rem) 60vw, 88vw"
              />
              <source
                type="image/webp"
                srcSet="/images/ronak-portrait-480.webp 480w, /images/ronak-portrait-941.webp 941w"
                sizes="(min-width: 60rem) 26rem, (min-width: 40rem) 60vw, 88vw"
              />
              <img
                src="/images/ronak-portrait-480.jpg"
                srcSet="/images/ronak-portrait-480.jpg 480w, /images/ronak-portrait-941.jpg 941w"
                sizes="(min-width: 60rem) 26rem, (min-width: 40rem) 60vw, 88vw"
                width={941}
                height={1672}
                alt="Portrait of Ronak Chavda in glasses and a dark shirt, lit from the side against a black background"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </figure>

          <div className={styles.text} data-reveal>
            <p className={styles.greeting}>{greeting}</p>
            {rest.map((p) => (
              <p key={p}>{annotateText(p, aboutMarks)}</p>
            ))}
          </div>
        </div>

        <figure className={`glass ${styles.quote}`} data-glow data-reveal>
          <span className={styles.quoteRule} aria-hidden="true" />
          <blockquote className={styles.quoteText}>
            <p>{quote}</p>
          </blockquote>
          <figcaption className={styles.quoteCredit}>
            <span aria-hidden="true">— </span>
            {quoteAuthor}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
