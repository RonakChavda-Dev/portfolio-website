import { LOGO_PATH, LOGO_VIEWBOX } from "@/lib/logo-path";

/** Static chrome rendering of the logo: the fallback when WebGL is unavailable. */
export function ChromeMarkStatic({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="chrome-face" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#FAFBFF" />
          <stop offset="0.34" stopColor="#AEB4BD" />
          <stop offset="0.5" stopColor="#4D535C" />
          <stop offset="0.56" stopColor="#FAFBFF" />
          <stop offset="0.72" stopColor="#AEB4BD" />
          <stop offset="1" stopColor="#23262B" />
        </linearGradient>
        <linearGradient id="chrome-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAFBFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#AEB4BD" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d={LOGO_PATH} fill="url(#chrome-face)" stroke="url(#chrome-edge)" strokeWidth="2" />
    </svg>
  );
}
