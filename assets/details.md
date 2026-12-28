# Design record for the RonakChavda-Dev profile README

This file records how the profile README was built. It is not part of the public profile content.

## Structure

`README.md` runs in this order:

1. ASCII name banner
2. Quote (GitHub alert)
3. **About me**: hero card, then the verbatim About Me text
4. **Socials**: seven badges
5. **GitHub stats**: overview and languages side by side, then the streak card, then the contribution graph

Every image is a local file in `assets/`. There are no hosted or third-party image URLs, so no card can break because an outside service is down.

**Changes Ronak asked for on 27 Dec 2026** (these override the original brief):
- The quote became the Mark Twain quote in a `[!WARNING]` alert.
- The portrait moved into a hero card.
- The socials became badges.
- The stats grew from one card to four, including a streak card and a contribution graph.
- No visitor counter was added; the original brief excludes it.

## Colors

The base is the **Silver Gelatin** palette (`assets/color (1).png`) plus pure black and white. Three **Obsidian** tones (`assets/color (3).png`) are used only to tell language segments apart.

| Color | Where |
| --- | --- |
| `#000000` | Hero card background (matches the photo's pure-black edges); the fade over the photo's left edge; left half of each badge |
| `#060709` | Background of the banner and stats cards; text on light badge segments |
| `#23262B` | 1px border on every card and badge; dividers; contribution graph level 0; sixth language color |
| `#4D535C` | Streak ring track; contribution level 1; fourth language color; outline around legend dots |
| `#AEB4BD` | Glow color; secondary text; "re-learning" in the hero; value side of social badges; contribution level 2; third language color |
| `#FAFBFF` | Main text and numbers; Website and Email badge values; streak ring; contribution level 3; first language color |
| `#FFFFFF` | Contribution level 4 |
| `#8B80A1` | Second language color |
| `#322D41` | Fifth language color |

**Glow** (all faint, all made from the approved colors):
- Each card has a radial highlight of `#AEB4BD` that starts at 13% opacity and fades to 0.
- The ASCII lettering has a soft `#AEB4BD` halo at 45% opacity.
- The current-streak ring glows.
- The brightest contribution squares glow.

**Shape:** cards have 16px corner radius and badges 8px.

**Hero blend:** the photo fills the card's full height and sits 52px in from the right edge (the `shift` value in `build_hero()`) so the face looks balanced. It keeps its original proportions and no cropping. A black-to-transparent gradient over the left 42% of the photo (opaque, then 55% at a quarter of the way, then clear) blends it into the card. The silver glow is drawn on top of the photo, so the background and the photo share the same tint and no edge shows.

GitHub controls the colors of page text, headings, links, and the alert. The photograph and logo are scaled but not edited.

## Supplied files used

| File | Use |
| --- | --- |
| `ASCII art.txt` | Read by the script for the banner. Each run of characters is placed at its exact column, so spacing never depends on fonts. Rebuilding the text from the SVG reproduces the source exactly. |
| `ascii-art-text.png` | Line pitch reference (about 2.17 × character width) |
| `name-banner.svg` | Inspected and left unchanged. It was superseded because its line pitch was taller than the reference and its spacing depended on fonts. |
| `About me.txt` | Copied verbatim below the hero card. The hero headline paraphrases it ("Aspiring developer, re-learning to code", "15 years old · Gujarat, India"). |
| `Ronak 2.png` | Embedded in `hero-card.svg` as a 2× JPEG, scaled to fit the 440px card height exactly, with its original proportions and nothing cropped |
| `Logo.png` | Used once, as the icon in the Website badge |
| `quote.png` | No longer used. Ronak replaced the quote. |
| `color (1)–(4).png` | Palettes |
| `GitHub Profile READMEs.txt` | Hierarchy reference; nothing copied |

`Ronak 1.png` is not referenced anywhere. Every supplied original is unchanged.

## New files and how to edit them

All graphics come from `assets/build-graphics.py`. Run it from the project root with `fonttools` and `Pillow` installed:

- `python assets/build-graphics.py --static` rebuilds `ronak-chavda-banner.svg`, `hero-card.svg`, and `badges/*.svg`.
  - To edit the hero text, photo size, or fade, change `build_hero()`.
  - To edit badge labels or values, change the `badges` list in `build_badges()`.
  - Colors are the constants at the top of the script.
- `python assets/build-graphics.py --stats` rebuilds `stats/overview.svg`, `stats/languages.svg`, `stats/streak.svg`, and `stats/contributions.svg`.

Supporting files:
- `assets/icons/*.svg`: brand icons from [simple-icons](https://simpleicons.org) (CC0). The email envelope is drawn in the script.
- `assets/fonts/`: subsets of Work Sans Regular and SemiBold and Domine Medium, made from Google Fonts, with their OFL licenses.
- `.github/workflows/refresh-stats.yml`: the daily stats refresh.

## Fonts

GitHub shows README SVGs as images, which cannot load web fonts. So all text in the hero, badges, and stats is converted to outlines from the bundled font files, with GPOS kerning applied. It looks the same everywhere and needs no fallback.

- **Work Sans** Regular and SemiBold: labels, headline, numbers, badges
- **Domine** Medium: "re-learning" in the hero headline
- **ASCII banner:** live monospaced text using `ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', 'Courier New', monospace`, pinned by column
- **Tangerine:** not used
- **README text:** GitHub's native fonts

## Quote credit

"Twenty years from now you will be more disappointed by the things that you didn’t do than by the ones you did do, so throw off the bowlines, sail away from safe harbor, catch the trade winds in your sails. Explore, Dream, Discover." It is credited as "— ***Mark Twain***", as in Ronak's source.

The attribution is widely disputed. The line is usually traced to H. Jackson Brown Jr.'s *P.S. I Love You* (1990), and it does not appear in Twain's writings.

## Statistics: source and refresh

**Sources** (public only; no personal token):

| Data | Source |
| --- | --- |
| Daily contributions and the yearly total | `https://github.com/users/RonakChavda-Dev/contributions`, the same data as the profile's contribution calendar |
| Public repositories and followers | `GET /users/RonakChavda-Dev` |
| Stars | Sum of `stargazers_count` across his own non-fork repositories |
| Languages | `GET /repos/…/languages` byte counts across his own non-fork repositories. The profile repo itself is excluded, so the generator script doesn't count as Python. |
| Streaks | Computed from the daily counts. The current streak counts back from today, or from yesterday if today has no contributions yet. |

**Refresh:** `.github/workflows/refresh-stats.yml` runs `--stats` every day at 03:17 UTC and can also be run by hand from the Actions tab. It commits only if a card changed.
- Bot commits don't count as Ronak's contributions.
- If a fetch or a sanity check fails (fewer than 360 days found, or the daily counts don't add up to the stated total), the script stops before writing anything, so the previous cards stay in place.
- **Until the workflow is pushed and has run**, the cards show the 26 Dec 2026 values printed on them ("Updated 26 Dec 2026").

**Coverage limits:**
- The contribution graph covers the last 12 months only, so "Total contributions" means the last year.
- Private contributions count only if "Private contributions" is turned on in the profile settings.

## Verification (27 Dec 2026)

- **Content:**
  - The About Me text matches `About me.txt` exactly.
  - All seven link targets match the supplied table exactly. The personal website was not opened.
  - Every local image path resolves, and there are no remote image URLs.
  - `Ronak 1` is not referenced anywhere.
- **Preview:** a local HTML approximation of GitHub (light and dark, 1012px desktop and 375px phone), rendered with headless Edge.
  - No clipping or overlap after the fixes.
  - On phones, the badges wrap, and the wide cards scale down to fit the screen.
- **Not done:**
  - The live GitHub page has not been checked, because publishing is left to Ronak.
  - The workflow has not run on GitHub yet; trigger it once from the Actions tab after pushing.
