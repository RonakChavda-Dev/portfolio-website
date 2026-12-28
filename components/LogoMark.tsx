import { LOGO_PATH, LOGO_VIEWBOX } from "@/lib/logo-path";

/** The supplied logo mark (assets/Logo.svg) without its square backdrop. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      className={className}
      viewBox={LOGO_VIEWBOX}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path d={LOGO_PATH} />
    </svg>
  );
}
