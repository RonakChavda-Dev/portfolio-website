import { BRAND_ICONS } from "@/lib/brand-icons";
import type { SocialKey } from "@/lib/content";

type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

export const ArrowUpRight = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M7 17 17 7M8.5 7H17v8.5" />
  </svg>
);

export const ArrowRight = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const ArrowDown = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);

export const ArrowUpIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export const ArrowLeft = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const CopyIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
  </svg>
);

export const CheckIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const MailIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

export const PlusIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const StarIcon = ({ className = "icon" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
    <path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5l-5.4 2.9 1.2-5.9L3.4 9.4l6-.7L12 3.2z" />
  </svg>
);

export const TerminalIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="m5 8 4 4-4 4M12 16h7" />
  </svg>
);

export const PinIcon = ({ className = "icon" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);

/** LinkedIn is no longer in simple-icons, so this is a plain drawn "in" mark. */
const LinkedInMark = ({ className = "icon" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
    <path d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1.6 7.4V18.5h3V9.4h-3zM7.1 4.6a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM10.6 9.4v9.1h3v-4.8c0-1.3.3-2.5 1.9-2.5 1.5 0 1.5 1.4 1.5 2.6v4.7h3v-5.3c0-2.6-.6-4.6-3.6-4.6-1.5 0-2.4.8-2.8 1.6h-.1V9.4h-2.9z" />
  </svg>
);

export function SocialIcon({ name, className = "icon" }: { name: SocialKey; className?: string }) {
  if (name === "linkedin") return <LinkedInMark className={className} />;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d={BRAND_ICONS[name]} />
    </svg>
  );
}
