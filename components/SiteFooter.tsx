import { AsciiFit } from "./AsciiFit";
import { AsciiNameWake } from "./AsciiNameWake";
import { ArrowUpIcon } from "./Icons";
import { LogoMark } from "./LogoMark";
import { asciiName } from "@/lib/content";
import styles from "./SiteFooter.module.css";

const asciiCols = Math.max(...asciiName.split("\n").map((l) => l.length));

export function SiteFooter() {
  return (
    <footer className={styles.footer} data-glow>
      <div className={styles.halo} aria-hidden="true" />
      <div className="container">
        <div className={styles.asciiWrap} aria-hidden="true" style={{ ["--cols" as string]: asciiCols }}>
          <pre className={styles.ascii}>
            {asciiName}
          </pre>
          <AsciiFit />
          <AsciiNameWake />
        </div>

        <div className={styles.bottom}>
          <a href="/" className={styles.logo} aria-label="Ronak Chavda, home">
            <LogoMark className={styles.mark} />
          </a>
          <p className={styles.meta}>
            <span className={styles.credit}>© 2026 Ronak Chavda</span>{" "}
            <span className={styles.credit}>
              · Some effects from{" "}
              <a href="https://opensourceui.in" rel="noopener">
                OpenSourceUI
              </a>
            </span>
          </p>
          <a href="#top" className={styles.top}>
            Back to top
            <ArrowUpIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
