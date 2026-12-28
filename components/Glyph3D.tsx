"use client";

import { useEffect, useRef, useState } from "react";
import type { GlyphOptions } from "@/lib/three/glyph-stage";
import type { GlyphName } from "@/lib/three/glyphs";
import styles from "./Glyph3D.module.css";

/**
 * A chrome object rendered with Three.js that turns to face the pointer.
 * The static SVG passed as `fallback` shows first and stays if WebGL is
 * missing. Three.js loads after the page is idle; all objects share one
 * renderer (lib/three/glyph-stage.ts). Decorative: hidden from assistive tech.
 */
export function Glyph3D({
  name,
  fallback,
  className,
  options,
}: {
  name: GlyphName;
  fallback: React.ReactNode;
  className?: string;
  options?: Omit<GlyphOptions, "onReady">;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const opts = useRef(options);

  useEffect(() => {
    let cancelled = false;
    let remove: (() => void) | undefined;
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(cb, { timeout: 1500 })
        : globalThis.setTimeout(cb, 300);
    const handle = idle(() => {
      import("@/lib/three/glyph-stage")
        .then(({ getGlyphStage }) => getGlyphStage())
        .then((stage) => {
          const canvas = canvasRef.current;
          if (cancelled || !stage || !canvas) return;
          remove = stage.add(name, canvas, { ...opts.current, onReady: () => !cancelled && setReady(true) });
        })
        .catch(() => {
          /* keep the static fallback */
        });
    });
    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(handle as number);
      else globalThis.clearTimeout(handle as number);
      remove?.();
    };
  }, [name]);

  return (
    <span className={`${styles.wrap} ${className ?? ""}`} data-ready={ready} aria-hidden="true">
      <span className={styles.fallback}>{fallback}</span>
      <canvas ref={canvasRef} className={styles.canvas} tabIndex={-1} />
    </span>
  );
}
