// Renders app/opengraph-image.png from scripts/og/og.html with a local Chrome.
// One-off: run `node scripts/og/render-og.mjs` after `npm run assets` if the share image should change.
// Needs playwright-core (not a project dependency): `npx -y -p playwright-core node scripts/og/render-og.mjs`.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(path.join(here, "og.html")).href, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(here, "..", "..", "app", "opengraph-image.png") });
await browser.close();
