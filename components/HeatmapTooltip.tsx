"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./GitHubStats.module.css";

/**
 * One shared tooltip for the contribution cells (event delegation, no per-cell
 * listeners). The tooltip is clamped inside the graph so it never overflows a phone screen.
 */
export function HeatmapTooltip({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  // Keep the tooltip inside the graph: clamp its centre by half its width
  useLayoutEffect(() => {
    const el = tipRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap || !tip) return;
    const half = el.offsetWidth / 2;
    const x = Math.min(Math.max(tip.x, half), wrap.clientWidth - half);
    el.style.left = `${x}px`;
  }, [tip]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onOver = (e: PointerEvent) => {
      const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
      if (!cell || !wrap.contains(cell)) return setTip(null);
      const r = cell.getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      setTip({ text: cell.dataset.tip ?? "", x: r.left - w.left + r.width / 2, y: r.top - w.top });
    };
    const onLeave = () => setTip(null);
    // Touch fires pointerleave as soon as the finger lifts, so a tapped tooltip
    // stays until the next tap elsewhere or a scroll instead.
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") onLeave();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !(e.target as HTMLElement).closest?.("[data-tip]")) onLeave();
    };
    wrap.addEventListener("pointerover", onOver);
    wrap.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onLeave, { passive: true });
    return () => {
      wrap.removeEventListener("pointerover", onOver);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.tipWrap}>
      {children}
      {tip ? (
        <span ref={tipRef} className={styles.tip} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
          {tip.text}
        </span>
      ) : null}
    </div>
  );
}
