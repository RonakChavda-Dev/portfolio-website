import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import github from "@/data/github.json";

/*
 * Site content. Text with a source file in assets/ is read from that file at
 * build time so the published copy always matches it exactly. Project facts
 * come from each repository's public README and description (checked
 * 27 Dec 2026). GitHub numbers come from the committed snapshot in
 * data/github.json (`npm run stats`), never from a runtime request.
 */

const assetText = (name: string) =>
  readFileSync(path.join(process.cwd(), "assets", name), "utf8").replace(/\r\n/g, "\n");

export const SITE_URL = "https://ronakchavda.dev";
export const NAME = "Ronak Chavda";

/** assets/about-me.txt, verbatim, split into paragraphs. */
export const aboutParagraphs: string[] = assetText("about-me.txt")
  .trim()
  .split(/\n\s*\n/)
  .map((p) => p.trim());

/*
 * assets/quote.txt: the body and its credit. brand.md omits the credit by
 * default because it is disputed; Ronak asked for it on 28 Dec 2026.
 */
const [quoteBody, quoteCredit] = assetText("quote.txt").split(/\n\s*\n\s*—/);
export const quote: string = quoteBody.trim();
export const quoteAuthor: string = (quoteCredit ?? "").trim();
if (!quoteAuthor) throw new Error("assets/quote.txt has no credit line");

/** Destinations from assets/socials.txt, keyed by label. */
const socials: Record<string, string> = Object.fromEntries(
  assetText("socials.txt")
    .split("\n")
    .map((line) => line.split(/\s+-\s+/))
    .filter((parts) => parts.length === 2)
    .map(([k, v]) => [k.trim().toLowerCase(), v.trim()]),
);

const need = (key: string) => {
  const value = socials[key];
  if (!value) throw new Error(`assets/socials.txt has no "${key}" entry`);
  return value;
};

if (need("website") !== SITE_URL) throw new Error("socials.txt website differs from SITE_URL");

export const EMAIL = need("email");

export type SocialKey = "github" | "x" | "linkedin" | "instagram" | "discord";
export type SocialLink = { key: SocialKey; label: string; handle: string; href: string };

export const socialLinks: SocialLink[] = [
  { key: "github", label: "GitHub", handle: "RonakChavda-Dev", href: need("github") },
  { key: "x", label: "X", handle: "@RonakChavda_Dev", href: need("x") },
  { key: "linkedin", label: "LinkedIn", handle: "Ronak Chavda", href: need("linkedin") },
  { key: "instagram", label: "Instagram", handle: "@ronak_chavda_dev", href: need("instagram") },
  { key: "discord", label: "Discord", handle: "Send a DM", href: need("discord") },
];

export const GITHUB_URL = need("github");

/** Ronak's own wording for the hero line (28 Dec 2026), one string per line. */
export const heroLines = ["I write code for fun.", "Hopefully for a living someday."];

/** Confirmed in brand.md. No longer shown on the page; kept for reference. */
export const learningNow = "I'm learning Python and building small programs.";

/**
 * Future topics need Ronak's confirmed wording before they are published.
 * Leave empty until he provides them; the card renders only when this has items.
 */
export const learningNext: string[] = [];
// The Learning section was removed at Ronak's request (28 Dec 2026);
// learningNext is kept for when he confirms topics.

export type Project = {
  slug: string;
  name: string;
  repoName: string;
  repo: string;
  description: string;
  /** A short fact the description does not already give. */
  note?: string;
  stack: string[];
  demo?: string;
  stars: number;
  year: string;
};

const repoFacts = github.repos as Record<string, { stars: number; created: string }>;
const repoUrl = (name: string) => `${GITHUB_URL}/${name}`;

const project = (p: Omit<Project, "repo" | "stars" | "year">): Project => {
  const facts = repoFacts[p.repoName];
  if (!facts) throw new Error(`data/github.json has no repository "${p.repoName}"`);
  return { ...p, repo: repoUrl(p.repoName), stars: facts.stars, year: facts.created.slice(0, 4) };
};

/*
 * Order and names from brand.md. Demo links are the repositories' own
 * homepage fields and returned HTTP 200 when checked on 27 Dec 2026.
 */
export const projects: Project[] = [
  project({
    slug: "wherewasi",
    name: "WhereWasI",
    repoName: "wherewasi",
    description:
      "A local-first CLI that restores your coding context after an interruption and suggests where to continue.",
    note: "Built for Reviere Hacks 2026",
    stack: ["Python", "Typer", "Rich", "SQLite"],
  }),
  project({
    slug: "resonant",
    name: "Resonant",
    repoName: "resonant-link-in-bio",
    description:
      "A link-in-bio and one-page portfolio builder with drag-and-drop editing and 120+ template colourways.",
    note: "Open source, MIT licensed",
    stack: ["TypeScript", "React", "Tailwind CSS", "Cloudflare Workers"],
    demo: "https://resonant.ronakchavda-dev.workers.dev/",
  }),
  project({
    slug: "sun-cafe",
    name: "Sun Café Prototype",
    repoName: "sun-cafe-prototype",
    description:
      "A concept site for a fictional cafe, built around a real-time 3D hall where you drag the sun through the day.",
    stack: ["Next.js", "three.js", "React Three Fiber", "Tailwind CSS"],
    demo: "https://sun-cafe-prototype.pages.dev/",
  }),
  project({
    slug: "red-crown",
    name: "Red Crown Shoes Prototype",
    repoName: "red-crown-shoes-prototype",
    description:
      "A concept storefront for a fictional sneaker label, with an interactive 3D shoe and a live colour customizer.",
    stack: ["Next.js", "React Three Fiber", "Tailwind CSS", "TypeScript"],
    demo: "https://redcrown-prototype.pages.dev/",
  }),
];

export const navItems = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#github", label: "GitHub" },
  { href: "#contact", label: "Contact" },
];

/** assets/ASCII art.txt with trailing whitespace trimmed; used once, decoratively. */
export const asciiName: string = assetText("ASCII art.txt")
  .split("\n")
  .map((l) => l.replace(/\s+$/, ""))
  .filter((l) => l.length > 0)
  .join("\n");

/* ---------------- GitHub snapshot ---------------- */

export type Day = { date: string; count: number; level: number };

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...opts });
export const shortDate = (iso: string) => fmt(iso, { day: "numeric", month: "short" });
export const longDate = (iso: string) => fmt(iso, { day: "numeric", month: "short", year: "numeric" });
export const monthYear = (iso: string) => fmt(iso, { month: "short", year: "numeric" });

export const stats = {
  updated: longDate(github.updated),
  profile: GITHUB_URL,
  overview: github.overview,
  languages: github.languages,
  streak: github.streak,
  days: (github.days as [string, number, number][]).map(([date, count, level]) => ({ date, count, level })),
};

export const totalStars = github.overview.stars;
