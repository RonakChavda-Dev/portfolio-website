import { HeatmapTooltip } from "./HeatmapTooltip";
import { ArrowUpRight } from "./Icons";
import { longDate, monthYear, shortDate, stats, type Day } from "@/lib/content";
import styles from "./GitHubStats.module.css";

/* Black and white, in palette order; the fourth is a hollow ring so it stays distinct from Support */
const langStyles: React.CSSProperties[] = [
  { background: "var(--sg-paper)" },
  { background: "var(--sg-midtone)" },
  { background: "var(--sg-support)" },
  { background: "transparent", boxShadow: "inset 0 0 0 1.5px var(--sg-midtone)" },
  { background: "var(--sg-accent)" },
  { background: "var(--sg-accent)" },
];

const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];
const nf = new Intl.NumberFormat("en-GB");

function weeksOf(days: Day[]) {
  const weeks: Day[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}

function monthLabels(weeks: Day[][]) {
  const labels: { col: number; label: string }[] = [];
  let last = "";
  weeks.forEach((week, col) => {
    const m = week[0].date.slice(0, 7);
    if (m === last) return;
    last = m;
    labels.push({
      col,
      label: new Date(`${week[0].date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    });
  });
  // Drop a label that would collide with the next one
  return labels.filter((l, i) => !(labels[i + 1] && labels[i + 1].col - l.col < 3));
}

function monthlyTotals(days: Day[]) {
  const totals = new Map<string, number>();
  for (const d of days) totals.set(d.date.slice(0, 7), (totals.get(d.date.slice(0, 7)) ?? 0) + d.count);
  return [...totals.entries()];
}

/*
 * On narrow cards the year is shown as three stacked blocks of about four
 * months each, split at month starts, so nothing scrolls sideways. Every
 * block uses the same column count, so the cells match in size.
 */
function thirds(weeks: Day[][]) {
  const starts = monthLabels(weeks).map((m) => m.col);
  const target = weeks.length / 3;
  const cut = (n: number) => starts.reduce((a, b) => (Math.abs(b - target * n) < Math.abs(a - target * n) ? b : a));
  const a = cut(1);
  const b = cut(2);
  return [weeks.slice(0, a), weeks.slice(a, b), weeks.slice(b)].filter((w) => w.length);
}

function Heatmap({ weeks, cols, className }: { weeks: Day[][]; cols: number; className?: string }) {
  return (
    <div className={`${styles.heatmap} ${className ?? ""}`} style={{ ["--weeks" as string]: cols }}>
      <div className={styles.months} aria-hidden="true">
        {monthLabels(weeks).map((m) => (
          <span key={`${m.col}-${m.label}`} style={{ gridColumn: `${m.col + 1} / span 4` }}>
            {m.label}
          </span>
        ))}
      </div>
      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className={styles.cells} aria-hidden="true">
        {weeks.flat().map((d) => (
          <span key={d.date} data-level={d.level} data-tip={tip(d)} />
        ))}
      </div>
    </div>
  );
}

const tip = (d: Day) =>
  `${d.count === 0 ? "No" : d.count} contribution${d.count === 1 ? "" : "s"} on ${longDate(d.date)}`;

export function GitHubStats() {
  const { overview, languages, streak, days, updated, profile } = stats;
  const weeks = weeksOf(days);
  const parts = thirds(weeks);
  const partCols = Math.max(...parts.map((p) => p.length));
  const busiest = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]);
  const activeDays = days.filter((d) => d.count > 0).length;

  const ringFraction = streak.longest.length ? Math.max(0.04, streak.current.length / streak.longest.length) : 0;
  const R = 44;
  const C = 2 * Math.PI * R;

  return (
    <section id="github" className="section" aria-labelledby="github-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 id="github-title" className="section-title">
            On GitHub
          </h2>
          <a href={profile} className="section-aside" target="_blank" rel="noopener noreferrer">
            @RonakChavda-Dev
            <ArrowUpRight />
            <span className="visually-hidden">(opens in a new tab)</span>
          </a>
        </div>

        <div className={styles.grid}>
          <article className={`glass glass-pad ${styles.overview}`} data-glow data-reveal>
            <h3 className="glass-label">
              <span className="dot" aria-hidden="true" />
              Overview
            </h3>
            <dl className={styles.numbers}>
              {[
                [overview.contributionsLastYear, "contributions, last year"],
                [overview.publicRepos, "public repositories"],
                [overview.stars, "stars earned"],
                [overview.followers, "followers"],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className={styles.numLabel}>{label}</dt>
                  <dd className={styles.num} data-count={n}>
                    {nf.format(Number(n))}
                  </dd>
                </div>
              ))}
            </dl>
          </article>

          <article className={`glass glass-pad ${styles.languages}`} data-glow data-reveal>
            <h3 className="glass-label">
              <span className="dot dot--midtone" aria-hidden="true" />
              Most used languages
            </h3>
            <div className={styles.bar} aria-hidden="true">
              {languages.map((l, i) => (
                <span
                  key={l.name}
                  style={{ flexGrow: l.percent, ...langStyles[i % langStyles.length] }}
                  data-first={i === 0 || undefined}
                />
              ))}
            </div>
            <ul className={styles.legend}>
              {languages.map((l, i) => (
                <li key={l.name}>
                  <span
                    className={styles.legendDot}
                    style={langStyles[i % langStyles.length]}
                    data-first={i === 0 || undefined}
                    aria-hidden="true"
                  />
                  <span className={styles.legendName}>{l.name}</span>
                  <span className={styles.legendValue}>{l.percent.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
            <p className="glass-foot">By code size across my own public repositories</p>
          </article>

          <article className={`glass glass-pad ${styles.streak}`} data-glow data-reveal>
            <h3 className="visually-hidden">Contribution streaks</h3>
            <div className={styles.streakCols}>
              <div className={`${styles.streakCol} ${styles.ringCol}`}>
                <div className={styles.ring}>
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r={R} className={styles.ringTrack} />
                    <circle
                      cx="50"
                      cy="50"
                      r={R}
                      className={styles.ringArc}
                      strokeDasharray={`${C * ringFraction} ${C}`}
                      transform="rotate(-90 50 50)"
                    />
                  </svg>
                  <p className={styles.ringNum} data-count={streak.current.length}>
                    {streak.current.length}
                  </p>
                </div>
                <p className={`${styles.streakLabel} ${styles.strong}`}>Current streak</p>
                <p className={styles.streakRange}>
                  {streak.current.length === 0
                    ? "—"
                    : streak.current.start === streak.current.end
                      ? shortDate(streak.current.end!)
                      : `${shortDate(streak.current.start!)} – ${shortDate(streak.current.end!)}`}
                </p>
              </div>
              <div className={styles.streakCol}>
                <p className={styles.streakNum} data-count={streak.longest.length}>
                  {streak.longest.length}
                </p>
                <p className={styles.streakLabel}>Longest streak</p>
                <p className={styles.streakRange}>
                  {streak.longest.start ? `${shortDate(streak.longest.start)} – ${shortDate(streak.longest.end!)}` : "—"}
                </p>
              </div>
            </div>
          </article>

          <article className={`glass glass-pad ${styles.calendar}`} data-glow data-reveal>
            <h3 className="glass-label">
              <span className="dot dot--midtone" aria-hidden="true" />
              Contributions
            </h3>

            <p className={styles.calFacts}>
              <span>
                <strong>{activeDays}</strong> active days
              </span>
              <span>
                Busiest day: <strong>{shortDate(busiest.date)}</strong>, {busiest.count} contributions
              </span>
            </p>

            <HeatmapTooltip>
              <div className={styles.calWrap} role="group" aria-label="Contribution graph for the last 12 months">
                {/* The whole year in one strip, where the card is wide enough */}
                <Heatmap weeks={weeks} cols={weeks.length} className={styles.full} />
                {/* Narrow cards: three blocks of about four months, no sideways scrolling */}
                <div className={styles.parts}>
                  {parts.map((p) => (
                    <Heatmap key={p[0][0].date} weeks={p} cols={partCols} />
                  ))}
                </div>
              </div>
            </HeatmapTooltip>

            <div className={styles.calFoot}>
              <div className={styles.scale} aria-hidden="true">
                Less
                {[0, 1, 2, 3, 4].map((l) => (
                  <span key={l} data-level={l} />
                ))}
                More
              </div>
            </div>

            <details className={styles.monthly}>
              <summary>
                Monthly totals
                <span className={styles.summaryIcon} aria-hidden="true" />
              </summary>
              <table>
                <caption className="visually-hidden">Contributions per month, last 12 months</caption>
                <thead>
                  <tr>
                    <th scope="col">Month</th>
                    <th scope="col">Contributions</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyTotals(days).map(([m, n]) => (
                    <tr key={m}>
                      <th scope="row">{monthYear(`${m}-01`)}</th>
                      <td>{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </article>
        </div>
        <p className={styles.note}>
          A snapshot of my public GitHub data, updated {updated}.
        </p>
      </div>
    </section>
  );
}
