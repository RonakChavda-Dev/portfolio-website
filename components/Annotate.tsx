/*
 * Annotated Text, from OpenSourceUI (https://opensourceui.in/components/annotated-text).
 * Copyright (c) 2026 Bidyut Kundu (OpenSourceUI). Used and modified under the
 * OpenSourceUI Personal & Non-Commercial License: https://opensourceui.in/license
 * This file is NOT covered by this repository's MIT licence.
 *
 * Changes for ronakchavda.dev:
 *  - the five variants the site may use (wavy, highlight, underline,
 *    doubleUnderline, arrow), with the original SVG paths and rough filters
 *  - dark colours from the palette (silver strokes, a faint Paper highlighter)
 *    instead of the light-mode purple / yellow / emerald / blue defaults
 *  - Tailwind classes replaced by a CSS module; the rough filters render once
 *    per page (<AnnotateDefs />) so their ids stay unique
 *  - the decoration draws in once on view (components/Motion.tsx)
 *  - annotateText() wraps exact phrases of verbatim source text
 */

import type { ReactNode } from "react";
import styles from "./Annotate.module.css";

/** The hand-drawn roughness filters. Render once per page. */
export function AnnotateDefs() {
  return (
    <svg className={styles.defs} aria-hidden="true" focusable="false">
      <defs>
        <filter id="hd-rough" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency={0.045} numOctaves={2} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={2.6} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="hd-rough-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency={0.035} numOctaves={2} seed={11} result="n2" />
          <feDisplacementMap in="SourceGraphic" in2="n2" scale={1.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

function WavyDecoration({ className }: Readonly<{ className?: string }>) {
  return (
    <svg className={className} viewBox="0 0 140 14" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M2,6 Q5.5,3 9,6 T17,6 T25,6 T33,6 T41,6 T49,6 T57,6 T65,6 T73,6 T81,6 T89,6 T97,6 T105,6 T113,6 T121,6 T129,6 T137,6"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
        filter="url(#hd-rough-soft)"
      />
    </svg>
  );
}

function HighlightDecoration({ className }: Readonly<{ className?: string }>) {
  return (
    <svg className={className} viewBox="0 0 170 26" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M4,17 C2,11 5,7 12,6 C45,2 95,2 138,4 C152,5 164,7 166,13
           C167,18 163,21 155,22 C112,24 60,24 16,22 C8,21.5 4,20 4,17 Z"
        fill="currentColor"
        filter="url(#hd-rough-soft)"
      />
    </svg>
  );
}

function UnderlineDecoration({ className }: Readonly<{ className?: string }>) {
  return (
    <svg className={className} viewBox="0 0 140 10" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M3,6 C40,3 100,3 137,5"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
        filter="url(#hd-rough-soft)"
      />
    </svg>
  );
}

function DoubleUnderlineDecoration({ className }: Readonly<{ className?: string }>) {
  return (
    <svg className={className} viewBox="0 0 140 16" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M3,5 C40,2 100,2 137,4"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
        filter="url(#hd-rough-soft)"
      />
      <path
        d="M5,12 C42,9 98,10 135,11"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
        opacity={0.75}
        filter="url(#hd-rough-soft)"
      />
    </svg>
  );
}

function ArrowUnderlineDecoration({ className }: Readonly<{ className?: string }>) {
  return (
    <svg className={className} viewBox="0 0 150 18" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M3,7 C45,3 105,4 140,8"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
        filter="url(#hd-rough-soft)"
      />
      <path
        d="M132,3 L142,8 L131,13"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#hd-rough-soft)"
      />
    </svg>
  );
}

const annotationStyles = {
  wavy: { Decoration: WavyDecoration, className: styles.wavy },
  highlight: { Decoration: HighlightDecoration, className: styles.highlight },
  underline: { Decoration: UnderlineDecoration, className: styles.underline },
  doubleUnderline: { Decoration: DoubleUnderlineDecoration, className: styles.doubleUnderline },
  arrow: { Decoration: ArrowUnderlineDecoration, className: styles.arrow },
} as const;

export type AnnotateVariant = keyof typeof annotationStyles;

export function Annotate({ variant, children }: { variant: AnnotateVariant; children: ReactNode }) {
  const { Decoration, className } = annotationStyles[variant];

  // The highlighter sits behind the words so it never covers the glyphs
  if (variant === "highlight") {
    return (
      <span className={styles.wrapper} data-annotate={variant}>
        <span className={styles.highlightText}>{children}</span>
        <Decoration className={`${styles.decoration} ${className}`} />
      </span>
    );
  }

  return (
    <span className={styles.wrapper} data-annotate={variant}>
      {children}
      <Decoration className={`${styles.decoration} ${className}`} />
    </span>
  );
}

/**
 * Wraps the first exact occurrence of each phrase in a paragraph with a mark,
 * leaving every character of the source text as it was.
 */
export function annotateText(text: string, marks: { phrase: string; variant: AnnotateVariant }[]): ReactNode[] {
  const found = marks
    .map((m) => ({ ...m, at: text.indexOf(m.phrase) }))
    .filter((m) => m.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out: ReactNode[] = [];
  let cursor = 0;
  for (const m of found) {
    if (m.at < cursor) continue;
    out.push(text.slice(cursor, m.at));
    out.push(
      <Annotate key={m.phrase} variant={m.variant}>
        {m.phrase}
      </Annotate>,
    );
    cursor = m.at + m.phrase.length;
  }
  out.push(text.slice(cursor));
  return out;
}

/** Fails the build if a marked phrase is no longer in the source text. */
export function assertPhrases(texts: string[], phrases: string[]) {
  for (const phrase of phrases) {
    if (!texts.some((t) => t.includes(phrase))) {
      throw new Error(`Annotated phrase "${phrase}" is no longer in the source text`);
    }
  }
}
