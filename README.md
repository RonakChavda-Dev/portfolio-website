# ronakchavda.dev

Ronak Chavda's personal portfolio. It is built with Next.js (App Router, static export), GSAP and Three.js.

```bash
npm install
npm run dev        # local development
npm run build      # static export to out/
npm run serve      # serve out/ like Cloudflare Pages (real 404 status)
```

## Refreshing content

- `npm run stats` refreshes the GitHub numbers in `data/github.json` from public data.
- `npm run assets` rebuilds the portrait, icons, the logo path and the fonts. It needs Python with fonttools, brotli and Pillow.

## Deploying

Deploy to Cloudflare Pages with the build command `npm run build` and the output directory `out`. `public/_headers` sets caching and security headers there.

The design system is documented in [docs/BRAND-STANDARD.md](docs/BRAND-STANDARD.md) and [brand.md](brand.md).
