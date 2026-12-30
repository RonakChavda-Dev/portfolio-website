# Changelog

All notable changes to [ronakchavda.dev](https://ronakchavda.dev). Versions follow [semantic versioning](https://semver.org).

## [3.1.0] - 2026-12-31

### Added

- A quiet ASCII character field behind the hero. It thickens and brightens a little around a mouse pointer, then settles and stops. It stays still on touch screens and with reduced motion.
- Four hand-drawn silver marks: an underline in the hero line, and in About a wavy line under "didn't work", a highlight on "re-learn programming" and a double underline under "and, preferably, pay me for". Each draws in once.
- The footer's ASCII name reacts to the mouse with the same wake as the hero field: its characters lift, brighten softly and settle back.
- A soft overhead spotlight with a faint carbon dot grid on the 404 page.
- The ASCII field, its footer wake, the hand-drawn marks and the 404 spotlight are adapted from [OpenSourceUI](https://opensourceui.in) and credited in the footer and the README.

### Changed

- On phones and tablets the contribution calendar no longer scrolls sideways. It shows the year as three stacked blocks of about four months each. Tapping a day keeps its tooltip open, and the tooltip stays on screen.
- The README screenshots show the current site, with all four projects in the Projects shot.

## [3.0.2] - 2026-12-28

### Changed

- The About portrait shows more of the photo, with a wider fade, without being scaled. It still blends into the page with no visible edge.
- The README is shorter and focused on the repository: what's inside, how to run it, where things are, deploying and the licence.

### Removed

- Two README screenshots that are no longer used.

## [3.0.1] - 2026-12-28

### Changed

- Rewrote the README for a public repository: who I am, what's on the site, the tech stack, how to run it locally, the project structure, deploying and the licence.
- Added README screenshots in `docs/screenshots/` and this changelog.

## [3.0.0] - 2026-12-28

A complete rebuild of the site.

### Added

- A centred hero with a beveled chrome 3D logo (three.js) that faces the cursor and spins slowly on touch screens.
- About me, read verbatim from `assets/`, with a portrait that blends into the page and the Mark Twain quote.
- A projects list with a 3D chrome glyph per project.
- An On GitHub section built from a committed snapshot (`npm run stats`).
- Contact with copy-to-clipboard email and every social link.
- A full-width ASCII name in the footer.
- An interactive 404 page with physics chrome objects.
- SEO: metadata, Open Graph and Twitter cards, JSON-LD, `rel="me"`, sitemap with images, robots, a web manifest and Cloudflare `_headers`.

### Changed

- A black-and-white design system with self-hosted Work Sans and Domine fonts.
- A flat full-width navigation with an animated phone menu.
- Hover effects are subtle and appear only with a mouse.

### Removed

- The light/dark theme, the old sections and the project screenshots.

## [2.0.0]

- A redesign with a light/dark theme, a new hero and new sections.

[3.1.0]: https://github.com/RonakChavda-Dev/portfolio-website/compare/v3.0.2...v3.1.0
[3.0.2]: https://github.com/RonakChavda-Dev/portfolio-website/compare/v3.0.1...v3.0.2
[3.0.1]: https://github.com/RonakChavda-Dev/portfolio-website/compare/v3.0.0...v3.0.1
[3.0.0]: https://github.com/RonakChavda-Dev/portfolio-website/compare/v2.0.0...v3.0.0
[2.0.0]: https://github.com/RonakChavda-Dev/portfolio-website/releases/tag/v2.0.0
