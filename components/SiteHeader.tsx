"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "./LogoMark";
import styles from "./SiteHeader.module.css";

type NavItem = { href: string; label: string };

/**
 * A flat, full-width bar: the logo as the home link on the left and plain
 * section links on the right, with a small lit marker under the section in
 * view. Below 48rem the links move into a full-width Menu sheet.
 */
export function SiteHeader({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Mark the section in view, and give the bar a backing once the page scrolls.
  useEffect(() => {
    const sections = items
      .map((i) => document.querySelector<HTMLElement>(i.href))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
            },
            { rootMargin: "-45% 0px -50% 0px" },
          )
        : null;
    sections.forEach((s) => observer?.observe(s));
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      if (window.scrollY < 200) setActive(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [items]);

  // Close the menu on Escape, an outside click, or when the screen grows past the breakpoint.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 48.0625rem)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className={styles.header} data-scrolled={scrolled || undefined} data-open={open || undefined} data-hero>
      <div ref={barRef} className={`container ${styles.bar}`}>
        <a href="/" className={styles.brand} aria-label="Ronak Chavda, home">
          <LogoMark className={styles.mark} />
        </a>

        <nav className={styles.nav} aria-label="Sections">
          <button
            ref={buttonRef}
            type="button"
            className={`${styles.menuButton} needs-js`}
            aria-expanded={open}
            aria-controls="site-nav-list"
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.menuLabel}>{open ? "Close" : "Menu"}</span>
            <span className={styles.burger} aria-hidden="true" data-open={open} />
          </button>
          <ul id="site-nav-list" className={styles.list} data-open={open}>
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={styles.link}
                  aria-current={active === item.href ? "true" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
