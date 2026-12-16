import { ArrowDown, Check, Star } from "lucide-react";

const REPO_URL = "https://github.com/mahendra-shah/GitTrek";

// Illustrative only: fictional repos, showing the three statuses a scan reports.
const DEMO_ROWS = [
  { title: "Add keyboard shortcuts to the command palette", repo: "acme/design-system #482", tag: "✓ available", tone: "safe" },
  { title: "Support YAML config files", repo: "orbit-labs/cli #1207", tag: "✗ 2 open PRs", tone: "danger" },
  { title: "Fix flaky retry test on Windows", repo: "northwind/api #96", tag: "~ draft PR", tone: "warn" },
] as const;

const STEPS = [
  { n: "01", title: "Filter", body: "Pick languages, labels, issue age, and repo quality gates like stars, forks and recent pushes." },
  { n: "02", title: "Scan", body: "GitTrek reads each issue's GraphQL timeline for cross-referenced PRs, drafts and linked branches." },
  { n: "03", title: "Ship", body: "Claim an issue nobody is working on, open the first PR, and track your GitHub badge progress." },
];

/** Visible, server-rendered hero: carries the page's single <h1> and the copy search engines index. */
export function LandingHero() {
  return (
    <>
      <section className="gt-hero" aria-labelledby="gt-hero-title">
        <div className="gt-container gt-hero-grid">
          <div>
            <span className="gt-eyebrow">
              <span className="gt-live-dot" aria-hidden="true" />
              Real-time PR collision detection for GitHub issues
            </span>
            <h1 id="gt-hero-title" className="gt-hero-title">
              Don&apos;t get <em>sniped</em> on GitHub issues.
            </h1>
            <p className="gt-hero-sub">
              GitTrek finds beginner-friendly open source issues and checks each one for competing pull
              requests, so you only spend your evening on work nobody else is already shipping.
            </p>
            <div className="gt-hero-ctas gt-hide-sm">
              <a href="#find" className="gt-btn gt-btn--primary gt-btn--lg">
                Find an open issue <ArrowDown size={16} />
              </a>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="gt-btn gt-btn--secondary gt-btn--lg">
                <Star size={16} /> Star on GitHub
              </a>
            </div>
            <ul className="gt-hero-proof">
              <li><Check size={14} /> Free and open source</li>
              <li><Check size={14} /> No signup to browse</li>
              <li><Check size={14} /> GitHub badge tracking</li>
            </ul>
          </div>

          <div className="gt-term" aria-label="Example scan output" role="img">
            <div className="gt-term-bar" aria-hidden="true">
              <i /><i /><i />
              <span>~/open-source</span>
            </div>
            <div className="gt-term-body" aria-hidden="true">
              <div className="gt-term-cmd">
                <span className="gt-term-dim">$</span> gittrek scan <b>--label</b> &quot;good first issue&quot; <b>--lang</b> ts
              </div>
              <div className="gt-term-dim" style={{ marginTop: 4 }}>Checking timelines for linked PRs…</div>
              <ul className="gt-term-rows">
                {DEMO_ROWS.map(r => (
                  <li key={r.repo} className="gt-term-row">
                    <div style={{ minWidth: 0 }}>
                      <span className="gt-term-row-title">{r.title}</span>
                      <span className="gt-term-row-repo">{r.repo}</span>
                    </div>
                    <span className={`gt-term-tag gt-term-tag--${r.tone}`}>{r.tag}</span>
                  </li>
                ))}
              </ul>
              <div className="gt-term-foot">
                → <b>1 of 3</b> still up for grabs<span className="gt-cursor" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="gt-container">
        <section className="gt-steps" aria-label="How GitTrek works">
          {STEPS.map(s => (
            <div key={s.n} className="gt-step">
              <span className="gt-step-n gt-mono">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
