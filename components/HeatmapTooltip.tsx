"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./GitHubStats.module.css";

/**
 * One shared tooltip for the contribution cells (event delegation, no per-cell
 * listeners). It also scrolls the graph to the most recent weeks on narrow screens.
 */
export function HeatmapTooltip({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const scroller = wrap.firstElementChild as HTMLElement | null;

    // Start at the most recent weeks, and keep it there through late layout
    // (fonts, reveal) until the visitor scrolls it themselves. Mark which edges
    // have more to show so CSS can fade them.
    let touched = false;
    const edges = () => {
      if (!scroller) return;
      const max = scroller.scrollWidth - scroller.clientWidth;
      scroller.dataset.more = max <= 1 ? "" : `${scroller.scrollLeft > 1 ? "start " : ""}${scroller.scrollLeft < max - 1 ? "end" : ""}`.trim();
    };
    const toEnd = () => {
      if (!scroller || touched) return;
      scroller.scrollLeft = scroller.scrollWidth;
      edges();
    };
    const touch = () => (touched = true);
    toEnd();
    const raf = requestAnimationFrame(toEnd);
    document.fonts?.ready.then(toEnd).catch(() => {});
    const ro = new ResizeObserver(toEnd);
    if (scroller) {
      ro.observe(scroller);
      scroller.addEventListener("scroll", edges, { passive: true });
      for (const t of ["pointerdown", "wheel", "touchstart", "keydown"]) scroller.addEventListener(t, touch, { passive: true });
    }

    const onOver = (e: PointerEvent) => {
      const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
      if (!cell || !wrap.contains(cell)) return setTip(null);
      const r = cell.getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      setTip({ text: cell.dataset.tip ?? "", x: r.left - w.left + r.width / 2, y: r.top - w.top });
    };
    const onLeave = () => setTip(null);
    wrap.addEventListener("pointerover", onOver);
    wrap.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (scroller) {
        scroller.removeEventListener("scroll", edges);
        for (const t of ["pointerdown", "wheel", "touchstart", "keydown"]) scroller.removeEventListener(t, touch);
      }
      wrap.removeEventListener("pointerover", onOver);
      wrap.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.tipWrap}>
      {children}
      {tip ? (
        <span className={styles.tip} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
          {tip.text}
        </span>
      ) : null}
    </div>
  );
}
