<p align="center">
  <img src="assets/ronak-chavda-banner.svg" width="820" alt="Ronak Chavda, written in large monospaced ASCII-art lettering">
</p>

<p align="center">
  The source code of <a href="https://ronakchavda.dev"><strong>ronakchavda.dev</strong></a>, my personal website.
</p>

<p align="center">
  <a href="https://github.com/RonakChavda-Dev/portfolio-website/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/RonakChavda-Dev/portfolio-website?style=flat-square&color=AEB4BD&labelColor=060709"></a>
  <a href="LICENSE.md"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-AEB4BD?style=flat-square&labelColor=060709"></a>
</p>

<p align="center">
  <img src="docs/screenshots/home.webp" width="820" alt="The home page: a chrome 3D logo above the name Ronak Chavda in large type, over a faint field of ASCII characters">
</p>

I'm Ronak, a 15-year-old aspiring developer from Gujarat, India. This is the site I built to show my projects and how to reach me. More about me is on the [site](https://ronakchavda.dev) and my [GitHub profile](https://github.com/RonakChavda-Dev).

## Inside

- **3D without downloads.** The chrome logo and project icons are three.js meshes lit by an environment map built from the colour palette at load time. They share one WebGL renderer, follow the cursor on desktop and spin on touch screens.
- **Stats without an API.** The GitHub section reads a snapshot in `data/github.json`, refreshed with `npm run stats`, so the page never waits on GitHub.
- **Content from plain files.** The About text, quote and links are read from `assets/*.txt` at build time.
- **A playable 404.** Chrome symbols fall into a tray and can be pushed around. Any [missing page](https://ronakchavda.dev/fell-over) shows it.
- **Accessible and static.** A static export with self-hosted fonts and no third-party requests. It works with the keyboard, reduced motion, no WebGL and no JavaScript.

<p align="center">
  <img src="docs/screenshots/projects.webp" width="404" alt="The Projects list: four projects, each with a chrome glyph, description, stack and links">
  <img src="docs/screenshots/404.webp" width="404" alt="The 404 page under a soft overhead spotlight, with a Back home button and a tray of fallen chrome symbols">
</p>

**Built with** Next.js 16 (static export), React 19, TypeScript, three.js, GSAP and CSS Modules.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/RonakChavda-Dev/portfolio-website.git
cd portfolio-website
npm install
npm run dev          # http://localhost:3000
```

| Command | Does |
| --- | --- |
| `npm run build` | Builds the static site into `out/` |
| `npm run serve` | Serves `out/` on port 4173 with a real 404, like the host does |
| `npm run typecheck` | Type-checks the project |
| `npm run stats` | Refreshes the GitHub snapshot (no token needed) |
| `npm run assets` | Rebuilds the portrait, icons, logo path and fonts from `assets/` (needs Python with `fonttools`, `brotli` and `Pillow`) |

## Where things are

```text
app/            pages, layout, SEO files and the 404
components/     one component and CSS Module per section
lib/content.ts  page content and project facts
lib/three/      3D material, geometry and the shared renderer
assets/         source text, photos, logo and fonts
docs/           design standard and screenshots
```

The design rules are in [`docs/BRAND-STANDARD.md`](docs/BRAND-STANDARD.md).

## Deploying

The site is hosted on Cloudflare Pages. It uses the build command `npm run build` and the output folder `out`, and `public/_headers` sets caching and security headers.

Changes are listed in the [changelog](CHANGELOG.md) and published as [releases](https://github.com/RonakChavda-Dev/portfolio-website/releases).

## Credits

Three effects are adapted from [OpenSourceUI](https://opensourceui.in) by Bidyut Kundu: the hero's ASCII field (`components/AsciiField.tsx`) and its cursor wake on the footer name (`components/AsciiNameWake.tsx`), the hand-drawn text marks (`components/Annotate.tsx`) and the 404 page's dark carbon spotlight (`app/not-found.module.css`). They are used under the [OpenSourceUI Personal & Non-Commercial License](https://opensourceui.in/license).

## Licence

The code is [MIT](LICENSE.md), except the OpenSourceUI adaptations listed under Credits, which keep their own licence. The personal material in `assets/` (my name, photos, logo and writing) is not for reuse.
