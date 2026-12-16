import { ArrowDown, Check, Star } from "lucide-react";
import { RARITY_ICON, RARITY_LABEL, XP, type Rarity } from "@/lib/quest";

const REPO_URL = "https://github.com/mahendra-shah/GitTrek";

const RARITIES: { r: Rarity; range: string }[] = [
  { r: "common", range: "< 1k ★" },
  { r: "rare", range: "1k–10k ★" },
  { r: "epic", range: "10k–50k ★" },
  { r: "legendary", range: "50k+ ★" },
];

const STEPS = [
  { n: "01", title: "Pick a quest", body: "Filter open issues by language, labels and repo quality. Rarity tells you how big the project is." },
  { n: "02", title: "Check for rivals", body: "GitTrek scans each issue's timeline for open PRs, drafts and linked branches, so you never duplicate work." },
  { n: "03", title: "Ship & level up", body: "Merge your PR, earn XP and progress real GitHub achievements in your Trophy room." },
];

/** Visible, server-rendered hero: carries the page's single <h1> and the copy search engines index. */
export function LandingHero() {
  return (
    <>
      <section className="gt-hero" aria-labelledby="gt-hero-title">
        <div className="gt-container gt-hero-grid">
          <div>
            <span className="gt-kicker gt-hide-sm">Real-time PR collision detection</span>
            <h1 id="gt-hero-title" className="gt-hero-title">
              Don&apos;t get <em>sniped</em>.
              <span className="gt-hero-line2">Claim the quest before anyone else does.</span>
            </h1>
            <p className="gt-hero-sub">
              GitTrek turns open-source issues into quests and checks each one for competing pull requests,
              so you only take on work nobody else is already shipping. Merge it, earn XP, and level up your real
              GitHub achievements.
            </p>
            <div className="gt-hero-ctas gt-hide-sm">
              <a href="#find" className="gt-btn gt-btn--gold gt-btn--lg">
                ▶ Start a quest <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="gt-btn gt-btn--secondary gt-btn--lg">
                <Star size={16} aria-hidden="true" /> Star on GitHub
              </a>
            </div>
            <ul className="gt-hero-proof">
              <li><Check size={14} aria-hidden="true" /> Free and open source</li>
              <li><Check size={14} aria-hidden="true" /> No signup to browse</li>
              <li><Check size={14} aria-hidden="true" /> Real GitHub badges</li>
            </ul>
          </div>

          <aside className="gt-legend-board gt-hide-sm" aria-labelledby="gt-legend-title">
            <h2 id="gt-legend-title"><span>HOW QUESTS WORK</span></h2>
            <div className="gt-rarity-grid">
              {RARITIES.map(({ r, range }) => (
                <div key={r} className="gt-rl">
                  <span className={`gt-gem gt-gem--sm gt-gem--${r}`} aria-hidden="true">{RARITY_ICON[r]}</span>
                  <b style={{ color: `var(--gt-r-${r === "legendary" ? "legend" : r})` }}>{RARITY_LABEL[r].toUpperCase()}</b>
                  {range}
                </div>
              ))}
            </div>
            <ul className="gt-status-legend">
              <li><span className="gt-status gt-status--safe">● Open</span> No PR yet. It&apos;s yours to take.</li>
              <li><span className="gt-status gt-status--warn">In progress</span> Draft PR or branch exists.</li>
              <li><span className="gt-status gt-status--danger">Contested</span> Someone already opened a PR.</li>
            </ul>
            <p className="gt-legend-foot">
              Merged PR <b>+{XP.mergedPR} XP</b> · Accepted answer <b>+{XP.acceptedAnswer} XP</b>
            </p>
          </aside>
        </div>
      </section>

      <div className="gt-container">
        <section className="gt-steps" aria-label="How GitTrek works">
          {STEPS.map(s => (
            <div key={s.n} className="gt-step">
              <span className="gt-step-n gt-px">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
