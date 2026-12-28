import { ChromeGlyph } from "./ChromeGlyph";
import { Glyph3D } from "./Glyph3D";
import { ArrowUpRight } from "./Icons";
import { GITHUB_URL, projects } from "@/lib/content";
import type { GlyphName } from "@/lib/three/glyphs";
import styles from "./Projects.module.css";

const glyphs: Record<string, Exclude<GlyphName, "logo">> = {
  wherewasi: "chevron",
  resonant: "ring",
  "sun-cafe": "sun",
  "red-crown": "crown",
};
const dots = ["dot", "dot dot--midtone", "dot dot--support", "dot dot--hollow"];

export function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 id="projects-title" className="section-title">
            Projects
          </h2>
          <a href={`${GITHUB_URL}?tab=repositories`} className="section-aside" target="_blank" rel="noopener noreferrer">
            All repositories
            <ArrowUpRight />
            <span className="visually-hidden">(opens GitHub in a new tab)</span>
          </a>
        </div>

        <ol className={styles.list}>
          {projects.map((p) => {
            const glyph = glyphs[p.slug] ?? "spark";
            return (
              <li key={p.slug} className={styles.row} data-glow data-reveal>
                <article id={`project-${p.slug}`} className={styles.item} aria-labelledby={`project-${p.slug}-title`}>
                  <Glyph3D name={glyph} className={styles.glyph} fallback={<ChromeGlyph name={glyph} />} />

                  <div className={styles.head}>
                    <h3 id={`project-${p.slug}-title`} className={styles.title}>
                      {p.name}
                    </h3>
                    <p className={styles.meta}>
                      <span className={styles.year}>{p.year}</span>
                      {p.note ? (
                        <>
                          <span className={styles.sep} aria-hidden="true">
                            ·
                          </span>
                          <span className="visually-hidden">, </span>
                          {p.note}
                        </>
                      ) : null}
                    </p>
                  </div>

                  <div className={styles.body}>
                    <p className={styles.description}>{p.description}</p>
                    <ul className={styles.stack} aria-label="Built with">
                      {p.stack.map((tool, j) => (
                        <li key={tool}>
                          <span className={dots[j % dots.length]} aria-hidden="true" />
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.links}>
                    <a href={p.repo} className={styles.action} target="_blank" rel="noopener noreferrer">
                      Repository
                      <ArrowUpRight />
                      <span className="visually-hidden">for {p.name} (opens in a new tab)</span>
                    </a>
                    {p.demo ? (
                      <a href={p.demo} className={styles.action} target="_blank" rel="noopener noreferrer">
                        Live demo
                        <ArrowUpRight />
                        <span className="visually-hidden">of {p.name} (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
