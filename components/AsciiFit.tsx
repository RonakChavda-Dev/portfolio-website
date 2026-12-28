"use client";

import { useEffect, useRef } from "react";

/**
 * Measures the monospace font's real character width and stores it as --ch on
 * the ASCII wrapper, so the name fills the content width exactly whichever
 * system monospace font the visitor has. Without JavaScript a safe 0.61 is used.
 */
export function AsciiFit() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const wrap = ref.current?.parentElement;
    const pre = wrap?.querySelector("pre");
    if (!wrap || !pre) return;
    const probe = document.createElement("span");
    probe.textContent = "0".repeat(100);
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font-size:100px;";
    probe.style.fontFamily = getComputedStyle(pre).fontFamily;
    document.body.appendChild(probe);
    const ratio = probe.getBoundingClientRect().width / 100 / 100;
    probe.remove();
    if (ratio > 0.3 && ratio < 0.9) wrap.style.setProperty("--ch", String(ratio * 1.01));
  }, []);
  return <span ref={ref} hidden />;
}
