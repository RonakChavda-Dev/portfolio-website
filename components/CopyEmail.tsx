"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

type Status = "idle" | "copied" | "failed";

function legacyCopy(text: string): boolean {
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function selectText(id: string) {
  const el = document.getElementById(id);
  const selection = window.getSelection();
  if (!el || !selection) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  selection.removeAllRanges();
  selection.addRange(range);
}

/**
 * Copies the address and reports the result in a polite live region.
 * On failure the address is selected so it can be copied by hand.
 */
export function CopyEmail({ email, targetId, statusClassName }: { email: string; targetId: string; statusClassName?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const iconRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const announce = (next: Status, text: string) => {
    // Clear first so repeating the same result is announced again
    setMessage("");
    window.setTimeout(() => {
      setStatus(next);
      setMessage(text);
    }, 50);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2600);
  };

  const onCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = legacyCopy(email);

    if (ok) {
      announce("copied", "Email address copied to your clipboard.");
      if (iconRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const { gsap } = await import("gsap");
        gsap.fromTo(iconRef.current, { scale: 0.4, rotate: -20 }, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(3)" });
      }
    } else {
      selectText(targetId);
      announce("failed", "Couldn't copy automatically. The address is selected, so you can copy it yourself.");
    }
  };

  return (
    <>
      <button type="button" className="btn btn--primary needs-js" onClick={onCopy}>
        <span ref={iconRef} style={{ display: "inline-flex" }}>
          {status === "copied" ? <CheckIcon /> : <CopyIcon />}
        </span>
        {status === "copied" ? "Copied" : "Copy email"}
      </button>
      <p role="status" aria-live="polite" className={statusClassName} data-status={message ? status : "idle"}>
        {message}
      </p>
    </>
  );
}
