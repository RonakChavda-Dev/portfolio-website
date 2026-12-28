# Ronak Chavda portfolio brand guide

The portfolio presents Ronak's work and what he is learning. Use a dark, quiet layout, generous spacing, readable text and a few polished interactions. Use the supplied site domain, logo, fonts and images.

## Color

Use the printed swatch labels in the supplied PNGs as the authority for authored color values. The gallery images guide gradient composition. Derive any translucent color, gradient, glass tint, glow, shadow, focus state or Three.js light and material tint from the tokens below. Use an approved color with zero alpha for gradient fades. Supplied photographs and original artwork retain their embedded colors.

| Source | Swatch | Hex | Website use |
| --- | --- | --- | --- |
| [Silver Gelatin](<assets/color (1).png>) | Ink | `#060709` | Page background, deep shadow |
| Silver Gelatin | Accent | `#23262B` | Raised surfaces and quiet borders |
| Silver Gelatin | Support | `#4D535C` | Decoration and inactive surface detail |
| Silver Gelatin | Midtone | `#AEB4BD` | Secondary copy and metallic reflection |
| Silver Gelatin | Paper | `#FAFBFF` | Primary text and bright rim lights |
| [Obsidian](<assets/color (3).png>) | Ink | `#110F1A` | Hero gradient and 404 backdrop |
| Obsidian | Accent | `#8B80A1` | Sparse lilac reflection |
| Obsidian | Support | `#322D41` | Deep gradient transition |
| Obsidian | Midtone | `#CCC6D9` | Focus ring or small highlight |
| Obsidian | Paper | `#F6F5FA` | Alternate pale highlight |

Use [Obsidian Drift](<assets/color (2).png>) for a broad, low-contrast lilac reflection and [Silver Gelatin Silk](<assets/color (4).png>) for a narrow silver highlight. The hero can blend Ink tones into a muted Obsidian reflection away from the text. Keep grain fine, static and barely visible. Check 4.5:1 contrast for normal text, 3:1 for large text and 3:1 for meaningful control boundaries and focus indicators against adjacent colors. The historical README mentions pure black and white. Use the printed website tokens for authored black and white roles.

## Typography and imagery

| Asset | Use |
| --- | --- |
| [Work Sans Regular](assets/fonts/WorkSans-Regular.ttf) | Body, labels and navigation, weight 400 |
| [Work Sans SemiBold](assets/fonts/WorkSans-SemiBold.ttf) | Hero, headings and key actions, weight 600 |
| [Domine Medium](assets/fonts/Domine-Medium.ttf) | Quote or isolated editorial emphasis, weight 500 |
| [Logo.svg](assets/Logo.svg) and [Logo.png](assets/Logo.png) | Primary identity in the header, footer and 404. Use the PNG where raster output is required. |
| [Ronak 2.png](<assets/Ronak 2.png>) | Preferred About portrait. Keep the face visible and blend the image into the dark surface. |
| [Ronak 1.png](<assets/Ronak 1.png>) | Optional motion-softened background if the hero benefits from a portrait. Use the gradient alone by default. |
| [ronak-chavda-banner.svg](assets/ronak-chavda-banner.svg), [Banner.png](assets/Banner.png), [ASCII art.txt](<assets/ASCII art.txt>), [name-banner.svg](assets/name-banner.svg) | Optional single ASCII treatment. Preserve character proportions, use it decoratively and keep the name available as text. |
| [Hero Card.png](<assets/Hero Card.png>) and [Hero Card.svg](<assets/Hero Card.svg>) | Existing README treatments. Use the original portrait for the new layout. |

Self-host the bundled fonts with their OFL notices and verify their glyph coverage. Use a local system fallback only for missing glyphs or font load failure. Set the About text in a comfortable reading measure of roughly 60–70 characters. Give informative portraits concise alt text and mark decorative textures and duplicate wordmarks as decorative.

## Copy and content

Write short, plain sentences in the first person when Ronak is speaking. Keep headings useful and buttons literal. Avoid filler badges, duplicate bios, GitHub stats, visitor counters, testimonials and unverified claims about clients, skills or project results.

- **Name and site:** Ronak Chavda, `https://ronakchavda.dev`.
- **About:** [about-me.txt](assets/about-me.txt) is the verbatim source. Any copy edits require Ronak's explicit wording or approval.
- **Current learning:** Python and small programming projects are confirmed. Suggested copy: “I'm learning Python and building small programs.” Future topics have no approved public wording in the supplied site assets. Confirm those items with Ronak before publishing them as plans.
- **Quote:** Use the quotation body from [quote.txt](assets/quote.txt), preserving its wording. The Mark Twain credit is disputed, as documented in [details.md](assets/details.md). Omit the author credit by default. [quote.png](assets/quote.png) depicts a different quote and is an alternate only if Ronak requests it. Render the chosen quote as HTML text.

### Projects

| Display name | Verified public repository |
| --- | --- |
| WhereWasI | [wherewasi](https://github.com/RonakChavda-Dev/wherewasi) |
| Resonant | [resonant-link-in-bio](https://github.com/RonakChavda-Dev/resonant-link-in-bio) |
| Sun Café Prototype | [sun-cafe-prototype](https://github.com/RonakChavda-Dev/sun-cafe-prototype) |
| Red Crown Shoes Prototype | [red-crown-shoes-prototype](https://github.com/RonakChavda-Dev/red-crown-shoes-prototype) |

### Contact

The exact destinations come from [socials.txt](assets/socials.txt). Use the website address for identity and canonical metadata. Keep the contact links in one place.

| Label | Destination |
| --- | --- |
| Email | [ronakchavda.dev@gmail.com](mailto:ronakchavda.dev@gmail.com) |
| GitHub | [RonakChavda-Dev](https://github.com/RonakChavda-Dev) |
| X | [@RonakChavda_Dev](https://x.com/RonakChavda_Dev) |
| LinkedIn | [Ronak Chavda](https://www.linkedin.com/in/ronak-chavda-903056416/) |
| Instagram | [@ronak_chavda_dev](https://www.instagram.com/ronak_chavda_dev/) |
| Discord | [Discord profile](https://discord.com/users/1491278430774366208) |

## Layout, motion and controls

- Use a centered, type-led hero over a distinctly dark gradient and a clear visual rhythm below it. Keep four project entries easy to compare on a wide screen and stack them on narrow screens. Group learning and future interests under one heading. Give the quote room within About and close with contact.
- Use translucent fills, a thin reflective edge and a short highlight on hover or focus for primary glass buttons. Keep a solid dark fallback where backdrop filtering is unavailable. Reserve glow for a few focal points.
- Use GSAP for a brief hero entrance, one-time section reveals and occasional feedback. Keep base content visible before enhancement. Respect reduced motion, clean up animations on unmount and avoid scroll hijacking or recurring effects over essential text.
- Use original Three.js geometry such as an extruded code bracket or a beveled form drawn from Ronak's logo. Chrome comes from contrast, bevels and reflections built with palette-derived tones. Lazy-load the scene, cap pixel density, pause rendering offscreen and dispose of resources on teardown. Use a static fallback. Keep decorative objects outside the reading and focus order.
- Let the 404 be the playful exception. Place the return-home action before the scene, use independently designed geometry and composition, and keep objects clear of text and controls.

## References

Use every reference site and supplied screenshot for inspiration only. Design an original portfolio for Ronak. Do not copy any reference website or page in full, recreate a visually indistinguishable layout, or reuse its source code, copy, artwork, or 3D models. Design the hero, navigation, project cards, glass controls and 404 interaction independently.

- [Ethan+ home](https://ethanplus.ai/) and [brand page](https://ethanplus.ai/brand) inform prominent type, small metallic accents and restrained glass feedback. Design original layouts, controls and objects using Ronak's brand.
- [Ethan+ 404](https://ethanplus.ai/fell-through) and the supplied screenshot show a playful physical interaction paired with an immediate recovery action. Use that interaction principle with Ronak's own copy, chrome objects and dark layout.
- [Shivam Sinha](https://www.helloshivam.com/) is a reference for a short, type-led introduction. [Alaa Mendili](https://www.mendili.xyz/) is a reference for making selected work easy to find after the intro.
- [Andreas](https://andreas.vision/) is listed in [inspirations.txt](assets/inspirations.txt). Its design could not be verified during this brief.
