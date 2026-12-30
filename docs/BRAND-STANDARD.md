# ronakchavda.dev: build standard (v3)

This is the design system as built, last revised on 28 Dec 2026. The owner's brand guide is [`brand.md`](../brand.md). Where Ronak has since decided otherwise, this file records his decision and it wins over brand.md.

## Who it's for, and the idea

The site is for visitors who want to know who Ronak Chavda is, what he has built and how to reach him. **The idea in one line:** a near-black, black-and-white page that opens with his name, shows real work as a plain list and backs it with real numbers.

## Ronak's decisions (December 2026)

- **Black and white.** Ink `#060709` everywhere. The Obsidian lilac is gone almost entirely; it survives only as the faintest tint in the glass rim's far corner and the 404 tray floor glow. Glows stay, silver or white and minimal.
- **Not Ethan+.** Nothing copies Ethan+ in layout or navigation: no floating pill nav, no inline headline pills, no buttons with counts, no kicker badge.
- **No Learning section.** "What I want to learn" appears only after Ronak confirms topics (`learningNext` in `lib/content.ts`).
- **Quote credit.** The quote is credited to Mark Twain at Ronak's request, overriding brand.md's default omission.
- **Projects are a list, not image cards.** No project images unless purpose-made art fits without cropping.
- **Don't repeat details.** Each fact appears once on the page.
- **Subtle hovers, none on touch.** Hover feedback is faint and slow, and only for fine pointers.
- **GitHub stats stay.** Ronak asked for them (27 Dec 2026), overriding brand.md's "avoid GitHub stats". Numbers come only from `data/github.json`.
- **No gradient text, no numbered section labels, no loud gradients or heavy glows**, and no glow, gradient or image that ends in a visible hard edge.

## Voice

- Ronak speaks in the first person, in short, plain sentences.
- Buttons and links say literally what they do: "Repository", "Live demo", "Copy email", "Send an email", "Back home", "Drop an object".
- The About text and the quote are read from `assets/` at build time and are never retyped. The hero line ("I write code for fun. / Hopefully for a living someday.") is Ronak's own wording, in `heroLines`.
- Facts come from `assets/`, from each project's README or from the GitHub snapshot. Don't add claims none of those support.

## Color tokens

| Token | Hex | Use |
| --- | --- | --- |
| `--sg-ink` | `#060709` | Page, Paper-button text, shadows |
| `--sg-accent` | `#23262B` | Flat: hairlines (`--line`), card borders, contribution level 0, resting ASCII name |
| `--sg-support` | `#4D535C` | Decoration, streak ring track, contribution level 1, third legend dot |
| `--sg-midtone` | `#AEB4BD` | Secondary copy, labels, silver glows, contribution level 2 |
| `--sg-paper` | `#FAFBFF` | Text, primary buttons, active-nav marker, contribution level 4 |
| `--ob-accent` | `#8B80A1` | Lilac: only the glass rim's far corner and the 404 tray floor |
| `--ob-midtone` | `#CCC6D9` | Focus ring, clipboard-failure text |

Translucent colors reuse a swatch's RGB channels with alpha, for example `rgb(var(--midtone-rgb) / 0.1)`. Contribution level 3 is Paper at 80%. The portrait's pad uses `rgb(1 1 1)`, the photo's own backdrop colour.

## Type

Self-hosted WOFF2 files from `assets/fonts`, served from `public/fonts` with their OFL notices. The subsets lack arrow and star glyphs, so those are SVG. Emoji fall back to system emoji fonts.

| Role | Font | Size / weight / leading |
| --- | --- | --- |
| Hero H1 (two lines) | Work Sans SemiBold | `clamp(3.5rem, 1rem + 11.5vw, 11.5rem)` / 600 / 0.88, -0.055em |
| Section H2 | Work Sans SemiBold | `clamp(2rem, …, 3.25rem)` / 600 / 1.04 |
| Project titles, numbers | Work Sans SemiBold | 1.375–3.25rem / 600 |
| Body | Work Sans Regular | 17–19px / 400 / 1.6–1.72 |
| Card labels (`.glass-label`) | Work Sans Regular | 12px uppercase, 0.14em tracking |
| Quote | Domine Medium | 19–26px / 500 / 1.55 |

## Layout

- **Width and spacing:** content width is 76rem with a `clamp(1.25rem, 4vw, 3rem)` gutter; sections are spaced `clamp(5.5rem, 11vw, 9.5rem)` apart.
- **Section heads:** an Accent hairline with a short glowing Silk highlight, then a plain H2.
- **Order:**
  1. Header: a flat full-width bar. Logo home link on the left, plain text links on the right (About, Projects, GitHub, Contact), a small lit marker under the section in view. Below 48rem the links move into a full-width Menu sheet that fades and slides in.
  2. Hero: fills the first screen (`100svh`), everything centred horizontally and vertically: the 3D chrome logo, then "Ronak / Chavda", a hairline and the hero line. No buttons.
  3. About me: the portrait beside the verbatim text, then the quote card with its credit.
  4. Projects: a hairline-separated list, one row per project.
  5. On GitHub: overview, languages, streaks and the contribution calendar, with one snapshot note.
  6. Get in touch: Email and Elsewhere cards.
  7. Footer: the full-width ASCII name, then the logo, © line and "Back to top".
- **Phones:** every grid becomes one column. The contribution calendar never scrolls sideways. Where its card is narrower than 44rem (a container query), the year shows as three stacked blocks of about four months each, split at month starts, with equal-sized cells capped near the desktop size. Tapping a cell keeps its tooltip open until the next tap or a scroll, and the tooltip stays inside the graph. The ASCII name is hidden below 30rem.

## Components

- **Liquid glass (`.glass`):** translucent Accent → Ink with an 18px backdrop blur (solid fallback), a Midtone sheen from the top-left, a faint pointer spotlight (fine pointers only) and a masked reflective rim over a flat Accent border.
- **Card labels and dots:** `.glass-label` is the uppercase label with a hairline below. Legend dots run Paper (small glow), Midtone, Support, then a hollow Midtone ring (`.dot--hollow`).
- **Project rows:** 3D glyph, name, year (with a note when it adds something), the one-line description, the stack as dots, then "Repository" and "Live demo" text links. A demo appears only when it is the repository's homepage and it responds.
- **Buttons:** `.btn` is a glass pill with one faint highlight sweep; `.btn--primary` is Paper with a soft silver shadow on hover.
- **Copy email:** tries the Clipboard API, then `execCommand`; if both fail it selects the address. Every outcome is announced in a polite `role="status"` region.
- **Hand-drawn marks (`components/Annotate.tsx`, OpenSourceUI's Annotated Text):** four on the whole page, no more. The hero line has a pen underline under "someday". About has three: a wavy error squiggle under "didn't work", a highlighter on "re-learn programming" and a double underline under "and, preferably, pay me for" (Ronak's picks, 31 Dec 2026). The strokes are Midtone and the highlighter is Paper at 12%, roughened by one shared SVG filter (`<AnnotateDefs />`). Each draws in once on view and is static under reduced motion or without JavaScript. The source text is unchanged, and the build fails if a marked phrase disappears from it.
- **Interaction hygiene:** every `:hover` rule sits inside `@media (hover: hover) and (pointer: fine)`. The tap highlight is transparent and mouse or tap focus shows no outline; keyboard focus shows the ring.

## Motion

GSAP only (`components/Motion.tsx`): a brief staggered hero entrance, one-time section reveals (ScrollTrigger, `once: true`), stat numbers that count up once and a small pop on Copy email. All reverted on unmount and off under `prefers-reduced-motion`. Content is visible without JavaScript.

- **Hero ASCII field (`components/AsciiField.tsx`, OpenSourceUI's ASCII Field):** a canvas of shaded monospace glyphs (`# S % ? 0 u i`) in sculpted noise folds, with a softened centre behind the name. Ambient glyphs are Midtone at 2.5–31% alpha. With a mouse, a spring-driven wake lifts the glyphs near the pointer along a Support → Midtone → Paper ramp with a faint silver glow. The ambient drift is off (`animate={false}`), and the loop stops once every cell settles, even while the pointer rests. Touch screens and reduced motion get the still field, and without JavaScript the plain backdrop shows.
- **404 spotlight (OpenSourceUI's Dark Carbon Spotlight):** an Accent-to-Ink stage, a soft overhead light, a vignette and a 3% dot-grid carbon. The original greys are mapped to the tokens. Pure CSS and static.
- **Attribution:** the footer reads "Some effects from OpenSourceUI" with a link, and the README has a Credits section. Both are required by OpenSourceUI's licence, so keep them while these components are in use.

## 3D

`lib/three/chrome.ts` renders a studio of palette panels into a PMREM environment map; nothing is downloaded.

- **One renderer for every icon** (`lib/three/glyph-stage.ts`, `components/Glyph3D.tsx`): the hero logo (a beveled extrusion of the exact logo path) and the project glyphs (chevron, ring, sun, crown) render into one offscreen WebGL canvas and are copied to their own 2D canvases. One context, one environment map.
- **With a mouse:** each icon turns to face the pointer, eases there and stops rendering once settled.
- **On touch screens:** icons ignore taps and turn steadily around their vertical axis (about 14 s per turn), only while on screen and while the tab is visible. The mode follows the media query live.
- **Reduced motion:** everything stays in its rest pose. Without WebGL the static SVG fallbacks stay.
- **404 field (`components/FallField.tsx`):** chrome `<` `>` `/` `{` `}`, rings and beads fall into a tray (8 to start, 14 at most), settle and sleep; the loop stops when all are asleep and wakes on a nudge, a tap or "Drop an object". `touch-action: pan-y` keeps page scrolling working.

## Imagery

- **Portrait:** `Ronak 2.png`, uncropped, 23rem wide on desktop and 15.5rem on phones. It sits on a pad of its own backdrop colour that fades slowly into the page, and its edges fade into that pad through a wide elliptical mask (narrower on phones, where the pad is narrower), so no edge can show.
- **ASCII name:** once, in the footer (`aria-hidden`), sized to the measured monospace character width so it spans the content width. It rests in Accent with a faint Support sheen. With a mouse, `components/AsciiNameWake.tsx` redraws its own characters on a canvas with the ASCII field's spring wake, and nothing else (no background field). Within about 170px of the pointer the characters lift a little and brighten toward a soft Midtone, never Paper. They scramble briefly while the pointer moves, then settle back into the name, and the loop stops. Touch screens, reduced motion and no-JS keep the plain `<pre>`.
- **Share image:** `app/opengraph-image.png`, rendered from `scripts/og/og.html` by `scripts/og/render-og.mjs`. Keep it in step with the hero copy.

## SEO

- `app/layout.tsx`: title, description, canonical, Open Graph, Twitter (site and creator), Apple web-app title, robots with large image previews, `rel="me"` links to the profiles, and JSON-LD for the WebSite, ProfilePage, Person and the four repositories (`SoftwareSourceCode`).
- The Contact links to profiles also carry `rel="me"`.
- `app/manifest.ts`, `app/robots.ts` and `app/sitemap.ts` (with image entries) are static. The 404 page is `noindex`.
- `public/_headers` sets Cloudflare Pages caching and security headers.

## Data

| What | Source | Refresh |
| --- | --- | --- |
| About text, quote, socials, ASCII name | `assets/*.txt`, read at build | Edit the asset file |
| GitHub numbers, languages, streaks, calendar, per-repo facts | `data/github.json` | `npm run stats`, then rebuild |
| Portrait, icons, logo path, fonts | `assets/` | `npm run assets` |

The site never calls GitHub at runtime. If a stats refresh fails its sanity checks, nothing is written.

## Accessibility checklist

- [ ] Normal text has at least 4.5:1 contrast; large text and control edges at least 3:1. Keyboard focus always shows the ring.
- [ ] A skip link is present, tab order is logical, the phone menu closes on Escape and returns focus, and "Back home" comes before the 404 scene.
- [ ] The contribution calendar is a labelled group that fits without sideways scrolling at every width, and its monthly totals are available as a table.
- [ ] The page works with reduced motion, without WebGL and without JavaScript.
- [ ] Nothing overflows horizontally from 320px to 2560px, in landscape phones or at 200% zoom.
- [ ] The About text and quote are verbatim.
- [ ] The page makes no requests to other hosts.

## Where things live

| What | Where |
| --- | --- |
| Tokens and shared components | `app/globals.css` |
| Content and project facts | `lib/content.ts` |
| GitHub snapshot | `data/github.json` (`scripts/github-stats.mjs`) |
| Sections | `components/*.tsx`, each with a `.module.css` |
| 3D | `lib/three/`, `components/Glyph3D.tsx`, `components/HeroObject.tsx`, `components/FallField.tsx` |
| 404 | `app/not-found.tsx` |
| Asset pipeline | `scripts/build-assets.mjs`, `scripts/build-fonts.py` |
| Local static server (returns a real 404) | `npm run serve` (`scripts/serve-out.mjs`) |

## References (inspiration only; nothing copied)

- **Ethan+ 404** ([fell-through](https://ethanplus.ai/fell-through)): the principle of a playful physical 404 with an immediate way home. Ronak's geometry, copy and layout are his own.
- **OpenSourceUI** ([opensourceui.in](https://opensourceui.in)): the ASCII field, the annotated text and the dark carbon spotlight are its components, adapted and recoloured, and used under its Personal & Non-Commercial License with attribution.
- **DesignTaste moodboard:** https://designtaste.wtf/?list=dt_x6t2ufcv (calm dark spacing, a portrait beside readable prose, a serif quote against sans-serif body, a clear 404 recovery route).
