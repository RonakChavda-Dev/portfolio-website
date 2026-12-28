<p align="center">
  <img src="assets/ronak-chavda-banner.svg" width="820" alt="Ronak Chavda, written in large monospaced ASCII-art lettering">
</p>

<p align="center">
  <strong>The source of <a href="https://ronakchavda.dev">ronakchavda.dev</a></strong>, my personal portfolio.<br>
  I write code for fun. Hopefully for a living someday.
</p>

<p align="center">
  <a href="https://ronakchavda.dev"><img alt="Live site" src="https://img.shields.io/badge/live-ronakchavda.dev-FAFBFF?style=flat-square&labelColor=060709"></a>
  <a href="https://github.com/RonakChavda-Dev/portfolio-website/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/RonakChavda-Dev/portfolio-website?style=flat-square&color=AEB4BD&labelColor=060709"></a>
  <a href="LICENSE.md"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-AEB4BD?style=flat-square&labelColor=060709"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-FAFBFF?style=flat-square&logo=nextdotjs&logoColor=FAFBFF&labelColor=060709">
  <img alt="three.js" src="https://img.shields.io/badge/three.js-0.188-FAFBFF?style=flat-square&logo=threedotjs&logoColor=FAFBFF&labelColor=060709">
  <img alt="Cloudflare Pages" src="https://img.shields.io/badge/hosted_on-Cloudflare_Pages-AEB4BD?style=flat-square&logo=cloudflarepages&logoColor=FAFBFF&labelColor=060709">
</p>

<p align="center">
  <img src="docs/screenshots/home.webp" width="820" alt="The home page: a chrome 3D logo above the name Ronak Chavda in large type, then the line “I write code for fun. Hopefully for a living someday.”">
</p>

> [!WARNING]
> Twenty years from now you will be more disappointed by the things that you didn’t do than by the ones you did do, so throw off the bowlines, sail away from safe harbor, catch the trade winds in your sails. Explore, Dream, Discover.
>
> — ***Mark Twain***

## Hello, World! 👋🏼

I'm **Ronak Chavda**, a *15-year-old* aspiring developer from Gujarat, India.

I used to be a so-called professional **vibe-coder**. By professional, I mean I was exceptionally good at telling AI that the code it wrote didn't work.

This repository is the website that introduces me: who I am, what I've built and how to reach me. The full story is on the [site](https://ronakchavda.dev) and my [GitHub profile](https://github.com/RonakChavda-Dev).

## What's on the site

| | |
| --- | --- |
| **Hero** | A beveled chrome extrusion of my logo, rendered with Three.js. With a mouse it turns to face the cursor; on phones it slowly spins. |
| **About me** | My own words, read verbatim from `assets/about-me.txt` at build time, beside a portrait that melts into the page. |
| **Projects** | [WhereWasI](https://github.com/RonakChavda-Dev/wherewasi), [Resonant](https://github.com/RonakChavda-Dev/resonant-link-in-bio), [Sun Café](https://github.com/RonakChavda-Dev/sun-cafe-prototype) and [Red Crown Shoes](https://github.com/RonakChavda-Dev/red-crown-shoes-prototype), each with a 3D chrome glyph, its stack and links. |
| **On GitHub** | Contributions, languages, streaks and a contribution calendar, from a committed snapshot (no API calls at runtime). |
| **Get in touch** | Copy-to-clipboard email with announced success or failure, and every social link in one place. |
| **404** | A small physics tray of chrome code symbols you can nudge, tap or drop more into. Try [ronakchavda.dev/fell-over](https://ronakchavda.dev/fell-over). |

<p align="center">
  <img src="docs/screenshots/projects.webp" width="404" alt="The Projects list: four rows, each with a chrome glyph, the project name and year, a one-line description, its stack and Repository and Live demo links">
  <img src="docs/screenshots/github.webp" width="404" alt="The On GitHub section: overview numbers, most used languages and streak cards">
</p>
<p align="center">
  <img src="docs/screenshots/404.webp" width="404" alt="The 404 page: “This page doesn't exist.”, a Back home button and a tray of fallen chrome symbols">
  <img src="docs/screenshots/mobile.webp" width="116" alt="The home page on a phone">
</p>

### Built to be fast, quiet and accessible

- **Black and white.** Every colour comes from a small printed palette (`#060709` ink to `#FAFBFF` paper). No gradient text, no loud glows.
- **One WebGL context for every 3D icon.** All chrome objects share one renderer and one environment map built from palette panels, so nothing is downloaded. Rendering stops once objects settle.
- **Static and self-contained.** A static export with self-hosted fonts and no third-party requests at runtime.
- **Accessible by default.** Skip link, keyboard-friendly phone menu, visible focus rings, polite live regions, and it works with reduced motion, without WebGL and without JavaScript.
- **SEO.** Open Graph and Twitter cards, JSON-LD (Person, ProfilePage, the four repositories), `rel="me"` profile links, sitemap, robots and a web manifest.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, `output: "export"`), React 19, TypeScript |
| Motion and 3D | [GSAP](https://gsap.com) with ScrollTrigger, [three.js](https://threejs.org) |
| Styling | Plain CSS with CSS Modules and design tokens in `app/globals.css` |
| Fonts | Work Sans and Domine, self-hosted (OFL) |
| Hosting | [Cloudflare Pages](https://pages.cloudflare.com) |

## Run it locally

You need **Node.js 20.9 or newer** and npm.

```bash
git clone https://github.com/RonakChavda-Dev/portfolio-website.git
cd portfolio-website
npm install
npm run dev
```

Then open <http://localhost:3000>.

To check the production build exactly as it will be deployed:

```bash
npm run build    # static export to out/
npm run serve    # serves out/ like Cloudflare Pages, with a real 404 status
```

`npm run serve` listens on <http://localhost:4173> (set `PORT` to change it).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server. |
| `npm run build` | Builds the static site into `out/`. |
| `npm run serve` | Serves `out/` locally with clean URLs and a real 404. |
| `npm run typecheck` | Runs the TypeScript compiler without emitting files. |
| `npm run stats` | Refreshes the GitHub numbers in `data/github.json` from public data (no token needed). Rebuild afterwards. |
| `npm run assets` | Rebuilds the portrait, icons, logo path and fonts from `assets/`. Needs Python with `fonttools`, `brotli` and `Pillow`. |

## Project structure

```text
app/                 routes, layout and SEO (layout.tsx, not-found.tsx, sitemap, robots, manifest)
components/          one component per section, each with its CSS Module
lib/content.ts       all page content and project facts
lib/three/           chrome material, glyph geometry and the shared 3D renderer
data/github.json     the GitHub stats snapshot
assets/              original source files: about text, quote, socials, photos, logo, fonts
public/              fonts, images and Cloudflare _headers
scripts/             asset pipeline, stats refresh, local server and share-image renderer
docs/                the build standard and README screenshots
```

### Editing content

- **About text, quote and social links** live in `assets/about-me.txt`, `assets/quote.txt` and `assets/socials.txt`. The site reads them at build time.
- **Projects** are in `lib/content.ts`. Their stars and creation years come from `data/github.json`.
- **Design rules** are documented in [`docs/BRAND-STANDARD.md`](docs/BRAND-STANDARD.md) and [`brand.md`](brand.md).

## Deploying

On Cloudflare Pages, use the build command `npm run build` and the output directory `out`. `out/404.html` becomes the not-found page, and `public/_headers` sets the caching and security headers.

## Releases

Versions follow [semantic versioning](https://semver.org). See the [changelog](CHANGELOG.md) and [releases](https://github.com/RonakChavda-Dev/portfolio-website/releases).

## Connect with me

<p>
  <a href="https://ronakchavda.dev"><img alt="Website" src="https://img.shields.io/badge/Website-ronakchavda.dev-FAFBFF?style=for-the-badge&labelColor=060709"></a>
  <a href="mailto:ronakchavda.dev@gmail.com"><img alt="Email" src="https://img.shields.io/badge/Email-say_hello-FAFBFF?style=for-the-badge&logo=gmail&logoColor=FAFBFF&labelColor=060709"></a>
  <a href="https://x.com/RonakChavda_Dev"><img alt="X" src="https://img.shields.io/badge/X-@RonakChavda__Dev-FAFBFF?style=for-the-badge&logo=x&logoColor=FAFBFF&labelColor=060709"></a>
  <a href="https://www.linkedin.com/in/ronak-chavda-903056416/"><img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-Ronak_Chavda-FAFBFF?style=for-the-badge&logoColor=FAFBFF&labelColor=060709"></a>
  <a href="https://www.instagram.com/ronak_chavda_dev/"><img alt="Instagram" src="https://img.shields.io/badge/Instagram-@ronak__chavda__dev-FAFBFF?style=for-the-badge&logo=instagram&logoColor=FAFBFF&labelColor=060709"></a>
  <a href="https://github.com/RonakChavda-Dev"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-RonakChavda--Dev-FAFBFF?style=for-the-badge&logo=github&logoColor=FAFBFF&labelColor=060709"></a>
  <a href="https://discord.com/users/1491278430774366208"><img alt="Discord" src="https://img.shields.io/badge/Discord-send_a_DM-FAFBFF?style=for-the-badge&logo=discord&logoColor=FAFBFF&labelColor=060709"></a>
</p>

## Licence

The code is released under the [MIT licence](LICENSE.md). My name, photos, logo and written words (the files in `assets/`) are personal. Please don't reuse them to present yourself or your own site.

<p align="center"><sub>(yeah that's all you get for free. 😂)</sub></p>
