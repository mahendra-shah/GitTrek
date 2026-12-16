/* eslint-disable react-hooks/purity */
import { Star, GitFork, MessageSquare, Clock, CheckSquare } from "lucide-react";
import { formatViewerReasons, type ViewerSummary } from "@/lib/viewer-summary";

export type PRStatus = {
  status: "safe" | "open_pr" | "draft_pr" | "linked_branch" | "checking" | "error" | "guest";
  openPrCount: number;
  draftPrCount: number;
  linkedBranches: number;
};

export type IssueItem = {
  id: number;
  number: number;
  title: string;
  htmlUrl: string;
  createdAt: string;
  updatedAt: string;
  comments: number;
  labels: string[];
  owner: string;
  repo: string;
  repository: {
    fullName: string;
    htmlUrl: string;
    stars: number;
    forks: number;
    pushedAt: string;
    isFork: boolean;
    ownerType?: string;
    language?: { name: string; color: string | null } | null;
  };
  tasks: { completed: number; total: number } | null;
  prStatus: PRStatus;
  isDiscussion?: boolean;
  /** Present when signed in — whether you already engaged with this issue/discussion */
  viewer?: ViewerSummary | null;
};

const MAX_LABELS = 5;

function fmt(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "m";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

function ago(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  const d = Math.floor(s / 86400);
  if (d < 30) return `${d}d ago`;
  const m = Math.floor(d / 30);
  if (m < 12) return `${m}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

/** Maps a PR status to the colour of the card's left rail. */
function railTone(issue: IssueItem): string {
  if (issue.isDiscussion) return "info";
  switch (issue.prStatus.status) {
    case "safe": return "safe";
    case "open_pr": return "danger";
    case "draft_pr":
    case "linked_branch": return "warn";
    default: return "";
  }
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function PRBadge({ s }: { s: PRStatus }) {
  if (s.status === "guest") return (
    <a
      href="/api/auth/login"
      className="gt-guest-lock"
      title="Sign in with GitHub to see if this issue is already being claimed"
    >
      <span className="gt-status gt-status--safe" aria-hidden="true">✅ Available</span>
      <span className="gt-guest-lock-text">🔒 Sign in to unlock</span>
    </a>
  );
  if (s.status === "checking") return <span className="gt-status gt-status--pulse">Checking…</span>;
  if (s.status === "safe") return (
    <span className="gt-status gt-status--safe" title="No one has opened a pull request for this issue yet. It's yours to claim.">
      ✅ Available
    </span>
  );
  if (s.status === "open_pr") return (
    <span className="gt-status gt-status--danger" title={`${plural(s.openPrCount || 1, "open pull request")} already reference this issue. You'd be competing.`}>
      ⚠️ Being Claimed
    </span>
  );
  if (s.status === "draft_pr") return (
    <span className="gt-status gt-status--warn" title="Someone has a draft pull request. They may not finish it, but proceed with caution.">
      🔶 Work in Progress
    </span>
  );
  if (s.status === "linked_branch") return (
    <span className="gt-status gt-status--warn" title="A developer has created a branch for this issue but hasn't opened a PR yet.">
      🔀 Branch Started
    </span>
  );
  return <span className="gt-status" title="Status currently unknown">Unknown</span>;
}

export function IssueCard({ issue, isGuest, appliedLabels = [], animationDelay = 0 }: { issue: IssueItem; isGuest?: boolean; appliedLabels?: string[]; animationDelay?: number }) {
  const hasRepoData = issue.repository.stars > 0 || issue.repository.forks > 0;
  const isDiscussion = !!issue.isDiscussion;

  const repoAgeDays = issue.repository.pushedAt
    ? Math.floor((Date.now() - new Date(issue.repository.pushedAt).getTime()) / 86400000)
    : 999;
  // Unicorn Opportunity = zero comments + recently active repo
  const isUnicorn = issue.comments === 0 && repoAgeDays <= 14;

  const repoLastActiveText = repoAgeDays === 0
    ? "active today"
    : repoAgeDays === 1
    ? "active yesterday"
    : repoAgeDays <= 30
    ? `active ${repoAgeDays}d ago`
    : null;
  const viewerHint = issue.viewer?.engaged ? formatViewerReasons(issue.viewer.reasons) : "";

  const highlight = (label: string) => {
    const l = label.toLowerCase();
    return appliedLabels.length > 0
      ? appliedLabels.some(al => al.toLowerCase() === l)
      : l === "good first issue" || l === "help wanted";
  };
  const shownLabels = issue.labels.slice(0, MAX_LABELS);
  const hiddenLabels = issue.labels.length - shownLabels.length;
  const tone = railTone(issue);

  return (
    <article
      className={`gt-issue${tone ? ` gt-issue--${tone}` : ""}`}
      style={{ animationDelay: `${animationDelay}s` }}
    >
      <div className="gt-issue-top">
        <div className="gt-issue-repo-row">
          <a href={issue.repository.htmlUrl} target="_blank" rel="noreferrer" className="gt-issue-repo" title={issue.repository.fullName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://github.com/${issue.owner}.png?size=40`} alt="" loading="lazy" width={18} height={18} />
            <span className="gt-issue-repo-name">{issue.repository.fullName}</span>
          </a>
          {issue.viewer?.engaged && (
            <span className="gt-chip gt-chip--info gt-chip--tiny" title={`You're involved: ${viewerHint}`}>
              👋 You engaged
            </span>
          )}
          {repoLastActiveText && (
            <span
              className={`gt-chip gt-chip--tiny ${repoAgeDays <= 7 ? "gt-chip--safe" : ""}`}
              title="When the repository last received a push"
            >
              {repoLastActiveText}
            </span>
          )}
        </div>

        <div className="gt-issue-status">
          {isDiscussion
            ? <span className="gt-status gt-status--info">🧠 Answer it</span>
            : <PRBadge s={issue.prStatus} />}
        </div>
      </div>

      <h3 className="gt-issue-title">
        {(isDiscussion || isUnicorn) && (
          <span className="gt-issue-flags">
            {isDiscussion && <span className="gt-chip gt-chip--info gt-chip--tiny">💬 Discussion</span>}
            {isUnicorn && (
              <span
                className="gt-chip gt-chip--accent gt-chip--tiny"
                title={isDiscussion
                  ? "Unicorn: zero replies in an active repo. Be the first to answer."
                  : "Unicorn: zero comments in a repo pushed to in the last 2 weeks. Grab it fast."}
              >
                🦄 Unicorn
              </span>
            )}
          </span>
        )}
        <a href={issue.htmlUrl} target="_blank" rel="noreferrer" data-testid="issue-card-title">
          {issue.title}
        </a>
        <span className="gt-issue-number gt-mono">#{issue.number}</span>
      </h3>

      {shownLabels.length > 0 && (
        <div className="gt-issue-labels">
          {shownLabels.map(label => (
            <span key={label} className={`gt-chip${highlight(label) ? " gt-chip--accent" : ""}`} title={label}>
              {label}
            </span>
          ))}
          {hiddenLabels > 0 && (
            <span className="gt-chip" title={issue.labels.slice(MAX_LABELS).join(", ")}>+{hiddenLabels}</span>
          )}
        </div>
      )}

      <div className="gt-issue-meta gt-mono">
        {issue.repository.language && (
          <span title="Repository's primary language">
            <i className="gt-lang-dot" style={{ background: issue.repository.language.color ?? "var(--gt-text-subtle)" }} aria-hidden="true" />
            {issue.repository.language.name}
          </span>
        )}
        {hasRepoData ? (
          <>
            <span title="Repository stars">
              <Star size={13} fill="var(--gt-star)" color="var(--gt-star)" />
              {fmt(issue.repository.stars)}
            </span>
            <span title="Repository forks">
              <GitFork size={13} />
              {fmt(issue.repository.forks)}
            </span>
          </>
        ) : isGuest ? (
          <span>Sign in to see repo stats</span>
        ) : null}
        <span title={plural(issue.comments, "comment")}>
          <MessageSquare size={13} />
          {issue.comments}
        </span>
        <span title={`Opened ${new Date(issue.createdAt).toLocaleString()}`}>
          <Clock size={13} />
          {ago(issue.createdAt)}
        </span>
        {issue.tasks && issue.tasks.total > 0 && (
          <span className="gt-tasks" title="Markdown task list completion">
            <CheckSquare size={12} style={{ color: "var(--gt-safe-text)" }} />
            {issue.tasks.completed} / {issue.tasks.total}
          </span>
        )}
      </div>
    </article>
  );
}
