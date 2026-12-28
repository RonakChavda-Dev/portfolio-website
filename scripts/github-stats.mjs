// Refreshes data/github.json from public GitHub data (no token needed).
// Run with `npm run stats`, then rebuild. The site never calls GitHub at runtime:
// the build reads the committed snapshot, so the page cannot break if GitHub is down.
//
// Sources match the profile README stats cards (assets/details.md):
//   contributions  https://github.com/users/<user>/contributions (the profile calendar)
//   repos, stars   GET /users/<user>/repos (own, non-fork)
//   followers      GET /users/<user>
//   languages      GET /repos/<user>/<repo>/languages, summed over own non-fork repos,
//                  excluding the profile repo so its generator script isn't counted
// If any fetch or sanity check fails, nothing is written and the old snapshot stays.
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USER = "RonakChavda-Dev";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "data", "github.json");
const headers = { "User-Agent": "portfolio-stats-build", Accept: "application/vnd.github+json" };

async function get(url, as = "json") {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return as === "json" ? res.json() : res.text();
}

const user = await get(`https://api.github.com/users/${USER}`);
const repos = (await get(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`)).filter((r) => !r.fork);

const stars = repos.reduce((n, r) => n + r.stargazers_count, 0);

const bytes = {};
for (const r of repos) {
  if (r.name.toLowerCase() === USER.toLowerCase()) continue;
  const langs = await get(`https://api.github.com/repos/${USER}/${r.name}/languages`);
  for (const [lang, n] of Object.entries(langs)) bytes[lang] = (bytes[lang] ?? 0) + n;
}
const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0);
const sorted = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
const top = sorted.slice(0, 5);
const otherBytes = sorted.slice(5).reduce((n, [, b]) => n + b, 0);
const languages = [...top, ...(otherBytes ? [["Other", otherBytes]] : [])].map(([name, b]) => ({
  name,
  percent: Math.round((b / totalBytes) * 1000) / 10,
}));

// Contribution calendar: each day cell has a data-date and an id; a tool-tip
// with for="<id>" carries the count ("No contributions on …" / "3 contributions on …").
const html = await get(`https://github.com/users/${USER}/contributions`, "text");
const cells = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"\s+data-level="(\d)"/g)];
const tips = new Map(
  [...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)].map((m) => [m[1], m[2]]),
);
const days = cells
  .map(([, date, id, level]) => {
    const tip = tips.get(id) ?? "";
    const n = /^(\d+)\s+contribution/.exec(tip.trim());
    return { date, count: n ? Number(n[1]) : 0, level: Number(level) };
  })
  .sort((a, b) => a.date.localeCompare(b.date));

const totalMatch = /([\d,]+)\s+contributions?\s+in the last year/.exec(html.replace(/\s+/g, " "));
const statedTotal = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : null;
const total = days.reduce((n, d) => n + d.count, 0);

if (days.length < 360) throw new Error(`Only ${days.length} days found; keeping the old snapshot.`);
if (statedTotal !== null && statedTotal !== total)
  throw new Error(`Daily counts add to ${total}, GitHub says ${statedTotal}; keeping the old snapshot.`);

// Streaks. The current streak counts back from today, or from yesterday if today is still empty.
let longest = { length: 0, start: null, end: null };
let run = { length: 0, start: null };
for (const d of days) {
  if (d.count > 0) {
    run = run.length ? { length: run.length + 1, start: run.start } : { length: 1, start: d.date };
    if (run.length > longest.length) longest = { length: run.length, start: run.start, end: d.date };
  } else run = { length: 0, start: null };
}
let i = days.length - 1;
if (i >= 0 && days[i].count === 0) i -= 1;
let current = { length: 0, start: null, end: null };
if (i >= 0 && days[i].count > 0) {
  current.end = days[i].date;
  while (i >= 0 && days[i].count > 0) {
    current.length += 1;
    current.start = days[i].date;
    i -= 1;
  }
}
const firstActive = days.find((d) => d.count > 0)?.date ?? null;

const data = {
  user: USER,
  updated: new Date().toISOString().slice(0, 10),
  overview: {
    contributionsLastYear: total,
    publicRepos: user.public_repos,
    stars,
    followers: user.followers,
    joined: user.created_at.slice(0, 10),
  },
  languages,
  repos: Object.fromEntries(
    repos.map((r) => [r.name, { stars: r.stargazers_count, created: r.created_at.slice(0, 10), pushed: r.pushed_at.slice(0, 10) }]),
  ),
  streak: { current, longest, firstActive },
  days: days.map(({ date, count, level }) => [date, count, level]),
};

await writeFile(out, JSON.stringify(data, null, 1) + "\n");
console.log(
  `github.json: ${total} contributions, ${user.public_repos} repos, ${stars} stars, ${user.followers} followers, ` +
    `streak ${current.length} (longest ${longest.length}), languages ${languages.map((l) => `${l.name} ${l.percent}%`).join(", ")}`,
);
