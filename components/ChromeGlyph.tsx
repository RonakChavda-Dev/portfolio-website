/*
 * Small static chrome glyphs drawn from the palette. The shared gradients live
 * once in <ChromeDefs /> so every glyph can reference them by id.
 * Decorative only: always aria-hidden.
 */

export type GlyphName = "brace" | "chevron" | "terminal" | "ring" | "sun" | "crown" | "spark";

export function ChromeDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="chrome-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAFBFF" />
          <stop offset="0.42" stopColor="#AEB4BD" />
          <stop offset="0.52" stopColor="#4D535C" />
          <stop offset="0.6" stopColor="#FAFBFF" />
          <stop offset="1" stopColor="#AEB4BD" />
        </linearGradient>
        <linearGradient id="chrome-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#AEB4BD" />
          <stop offset="0.45" stopColor="#4D535C" />
          <stop offset="0.58" stopColor="#FAFBFF" />
          <stop offset="1" stopColor="#23262B" />
        </linearGradient>
        <radialGradient id="chrome-bead" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FAFBFF" />
          <stop offset="0.5" stopColor="#AEB4BD" />
          <stop offset="1" stopColor="#23262B" />
        </radialGradient>
      </defs>
    </svg>
  );
}

const paths: Record<GlyphName, React.ReactNode> = {
  brace: (
    <>
      <path d="M15 8c-3 0-4 1.2-4 3.4v4.2c0 1.7-1 2.6-3.2 2.8 2.2.2 3.2 1.1 3.2 2.8v4.2c0 2.2 1 3.4 4 3.4" stroke="url(#chrome-a)" />
      <path d="M25 8c3 0 4 1.2 4 3.4v4.2c0 1.7 1 2.6 3.2 2.8-2.2.2-3.2 1.1-3.2 2.8v4.2c0 2.2-1 3.4-4 3.4" stroke="url(#chrome-b)" />
    </>
  ),
  chevron: <path d="M14 10l10 10-10 10" stroke="url(#chrome-a)" />,
  terminal: (
    <>
      <path d="M9 12l7 7-7 7" stroke="url(#chrome-a)" />
      <path d="M20 27h11" stroke="url(#chrome-a)" />
    </>
  ),
  ring: <circle cx="20" cy="20" r="10" stroke="url(#chrome-b)" />,
  sun: (
    <>
      <path d="M8 26a12 12 0 0 1 24 0" stroke="url(#chrome-a)" />
      <path d="M5 31h30" stroke="url(#chrome-b)" />
    </>
  ),
  crown: <path d="M8 28l2-15 6.5 7L20 10l3.5 10 6.5-7 2 15z" stroke="url(#chrome-a)" />,
  spark: (
    <>
      <path d="M20 7v26M7 20h26" stroke="url(#chrome-a)" />
      <circle cx="20" cy="20" r="3.4" fill="url(#chrome-bead)" stroke="none" />
    </>
  ),
};

export function ChromeGlyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
