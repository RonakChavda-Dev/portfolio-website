"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

declare global {
  interface Window {
    __heroPlayed?: boolean;
  }
}

/**
 * Authored motion for the page:
 *  - a brief entrance for elements marked [data-hero]
 *  - a one-time reveal for elements marked [data-reveal]
 * Content is visible without JavaScript; with reduced motion nothing animates.
 */
export function Motion() {
  useGSAP(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      window.__heroPlayed = true;
      const hero = gsap.utils.toArray<HTMLElement>("[data-hero]");
      // Hold the hidden state inline before releasing the CSS class
      gsap.set(hero, { opacity: 0, y: 24 });
      root.classList.remove("motion");

      gsap.to(hero, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        delay: 0.05,
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 32,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // Hand-drawn marks draw in once, left to right. The hero's waits for the entrance.
      gsap.utils.toArray<HTMLElement>("[data-annotate]").forEach((el) => {
        const svg = el.querySelector("svg");
        if (!svg) return;
        const inHero = !!el.closest("[data-hero]");
        const timing = inHero
          ? { delay: 1.05 }
          : { scrollTrigger: { trigger: el, start: "top 82%", once: true }, delay: 0.25 };
        gsap.fromTo(
          svg,
          { clipPath: "inset(-50% 100% -50% -10%)" },
          {
            clipPath: "inset(-50% -10% -50% -10%)",
            duration: el.dataset.annotate === "highlight" ? 0.9 : 0.85,
            ease: "power2.inOut",
            clearProps: "clipPath",
            ...timing,
          },
        );
      });

      // Stats count up once, the first time they scroll into view
      const nf = new Intl.NumberFormat("en-GB");
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        if (!Number.isFinite(end) || end < 2) return;
        const counter = { v: 0 };
        gsap.to(counter, {
          v: end,
          duration: 1.1,
          ease: "power2.out",
          immediateRender: false,
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = nf.format(Math.round(counter.v));
          },
          onComplete: () => {
            el.textContent = nf.format(end);
          },
        });
      });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      root.classList.remove("motion");
    });

    return () => mm.revert();
  });

  return null;
}
