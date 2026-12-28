import { CopyEmail } from "./CopyEmail";
import { ArrowUpRight, MailIcon, SocialIcon } from "./Icons";
import { EMAIL, socialLinks } from "@/lib/content";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 id="contact-title" className="section-title">
            Get in touch
          </h2>
        </div>

        <div className={styles.grid}>
          <article className={`glass glass-pad ${styles.email}`} data-glow data-reveal>
            <h3 className="glass-label">
              <span className="dot" aria-hidden="true" />
              Email
            </h3>
            <p className={styles.address}>
              <span id="email-address">{EMAIL}</span>
            </p>
            <div className={styles.actions}>
              <CopyEmail email={EMAIL} targetId="email-address" statusClassName={styles.status} />
              <a href={`mailto:${EMAIL}`} className="btn">
                <MailIcon />
                Send an email
              </a>
            </div>
          </article>

          <article className={`glass glass-pad ${styles.elsewhere}`} data-glow data-reveal>
            <h3 className="glass-label">
              <span className="dot dot--midtone" aria-hidden="true" />
              Elsewhere
            </h3>
            <ul className={styles.list}>
              {socialLinks.map((s) => (
                <li key={s.key}>
                  <a href={s.href} className={styles.row} target="_blank" rel="me noopener noreferrer">
                    <span className={styles.icon}>
                      <SocialIcon name={s.key} />
                    </span>
                    <span className={styles.label}>{s.label}</span>
                    <span className={styles.handle}>{s.handle}</span>
                    <ArrowUpRight className={`icon ${styles.arrow}`} />
                    <span className="visually-hidden">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
