import { AsciiFit } from "./AsciiFit";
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
          <pre className={styles.ascii} data-glow-child>
            {asciiName}
          </pre>
          <AsciiFit />
        </div>

        <div className={styles.bottom}>
          <a href="/" className={styles.logo} aria-label="Ronak Chavda, home">
            <LogoMark className={styles.mark} />
          </a>
          <p className={styles.meta}>© 2026 Ronak Chavda</p>
          <a href="#top" className={styles.top}>
            Back to top
            <ArrowUpIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
