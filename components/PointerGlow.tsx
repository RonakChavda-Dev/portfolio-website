"use client";

import { useEffect } from "react";

/**
 * Feeds the pointer position to every [data-glow] element as --mx / --my
 * (in px, relative to the element) and marks it data-glowing while the
 * pointer is over it. Children marked [data-glow-child] also get --ax / --ay
 * relative to themselves, so a gradient clipped to them can follow the pointer.
 * CSS decides what glows. Updates are batched per frame.
 */
export function PointerGlow() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-glow]"));
    const cleanups = targets.map((el) => {
      const children = Array.from(el.querySelectorAll<HTMLElement>("[data-glow-child]"));
      let raf = 0;
      let cx = 0;
      let cy = 0;
      const flush = () => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${cx - r.left}px`);
        el.style.setProperty("--my", `${cy - r.top}px`);
        for (const child of children) {
          const c = child.getBoundingClientRect();
          child.style.setProperty("--ax", `${cx - c.left}px`);
          child.style.setProperty("--ay", `${cy - c.top}px`);
        }
      };
      const onMove = (e: PointerEvent) => {
        cx = e.clientX;
        cy = e.clientY;
        el.dataset.glowing = "true";
        if (!raf) raf = requestAnimationFrame(flush);
      };
      const onLeave = () => {
        delete el.dataset.glowing;
      };
      el.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerleave", onLeave);
      return () => {
        cancelAnimationFrame(raf);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
