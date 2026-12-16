/* eslint-disable react-hooks/purity */
import { Star, GitFork, MessageSquare, Clock, CheckSquare } from "lucide-react";
import { formatViewerReasons, type ViewerSummary } from "@/lib/viewer-summary";
import { rarityForRepo, questReward, RARITY_ICON, RARITY_LABEL } from "@/lib/quest";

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

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Quest status pill, from GitTrek's PR-collision check. */
function QuestStatus({ s }: { s: PRStatus }) {
  if (s.status === "guest") return (
    <a
      href="/api/auth/login"
      className="gt-guest-lock"
      title="Sign in with GitHub to see if someone is already working on this quest"
    >
      <span className="gt-status gt-status--safe" aria-hidden="true">● Open</span>
      <span className="gt-guest-lock-text">🔒 Sign in to unlock</span>
    </a>
  );
  if (s.status === "checking") return <span className="gt-status gt-status--pulse">Scouting…</span>;
  if (s.status === "safe") return (
    <span className="gt-status gt-status--safe" title="No one has opened a pull request for this issue yet. It's yours to take.">
      ● Open · no PRs
    </span>
  );
  if (s.status === "open_pr") {
    const rivals = Math.max(1, s.openPrCount);
    return (
      <span className="gt-status gt-status--danger" title={`${plural(rivals, "open pull request")} already reference this issue. You'd be competing.`}>
        Contested · {plural(rivals, "rival")}
      </span>
    );
  }
  if (s.status === "draft_pr") return (
    <span className="gt-status gt-status--warn" title="Someone has a draft pull request. They may not finish it, but proceed with caution.">
      In progress · draft PR
    </span>
  );
  if (s.status === "linked_branch") return (
    <span className="gt-status gt-status--warn" title="A developer has created a branch for this issue but hasn't opened a PR yet.">
      In progress · branch
    </span>
  );
  return <span className="gt-status" title="Status currently unknown">Unknown</span>;
}

/**
 * The repository's avatar (GitHub shows the owner's avatar as a repo's icon),
 * layered over the rarity emoji, which stays visible if the image fails to load.
 */
function RepoAvatar({ owner }: { owner: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="gt-gem-avatar"
      src={`https://github.com/${encodeURIComponent(owner)}.png?size=96`}
      alt=""
      width={48}
      height={48}
      loading="lazy"
      onError={(e) => { e.currentTarget.style.display = "none"; }}
    />
  );
}

export function IssueCard({ issue, isGuest, appliedLabels = [], animationDelay = 0 }: { issue: IssueItem; isGuest?: boolean; appliedLabels?: string[]; animationDelay?: number }) {
  const hasRepoData = issue.repository.stars > 0 || issue.repository.forks > 0;
  const isDiscussion = !!issue.isDiscussion;
  const contested = !isDiscussion && issue.prStatus.status === "open_pr";
  const rarity = isDiscussion ? null : rarityForRepo(issue.repository.stars, hasRepoData);
  const reward = questReward(isDiscussion);

  const repoAgeDays = issue.repository.pushedAt
    ? Math.floor((Date.now() - new Date(issue.repository.pushedAt).getTime()) / 86400000)
    : 999;
  // Unicorn = zero comments in a repo pushed to within the last two weeks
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

  return (
    <article
      className={`gt-issue gt-quest${contested ? " gt-quest--contested" : ""}`}
      style={{ animationDelay: `${animationDelay}s` }}
    >
      {rarity ? (
        <span
          className={`gt-gem gt-gem--${rarity}`}
          title={rarity === "unknown" ? "Rarity hidden: sign in to load repo stats" : `${RARITY_LABEL[rarity]} quest: ${fmt(issue.repository.stars)} stars`}
          aria-label={rarity === "unknown" ? "Rarity hidden" : `${RARITY_LABEL[rarity]} quest`}
        >
          <span aria-hidden="true">{RARITY_ICON[rarity]}</span>
          <RepoAvatar owner={issue.owner} />
          {rarity !== "unknown" && <small aria-hidden="true">{RARITY_LABEL[rarity].toUpperCase()}</small>}
        </span>
      ) : (
        <span className="gt-gem gt-gem--discussion" title="Discussion quest">
          <span aria-hidden="true">💬</span>
          <RepoAvatar owner={issue.owner} />
          <small>Q&amp;A</small>
        </span>
      )}

      <div style={{ minWidth: 0 }}>
        <div className="gt-issue-repo-row">
          <a href={issue.repository.htmlUrl} target="_blank" rel="noreferrer" className="gt-issue-repo" title={issue.repository.fullName}>
            <span className="gt-issue-repo-name">{issue.repository.fullName}</span>
          </a>
          {issue.viewer?.engaged && (
            <span className="gt-chip gt-chip--info gt-chip--tiny" title={`You're involved: ${viewerHint}`}>
              <span className="gt-ico" aria-hidden="true">👋</span>You engaged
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

        <h3 className="gt-issue-title">
          {isUnicorn && (
            <span className="gt-issue-flags">
              <span
                className="gt-chip gt-chip--accent gt-chip--tiny"
                title={isDiscussion
                  ? "Unicorn: zero replies in an active repo. Be the first to answer."
                  : "Unicorn: zero comments in a repo pushed to in the last 2 weeks. Grab it fast."}
              >
                <span className="gt-ico" aria-hidden="true">🦄</span>Unicorn
              </span>
            </span>
          )}
          <a href={issue.htmlUrl} target="_blank" rel="noreferrer" data-testid="issue-card-title">
            {issue.title}
          </a>
          <span className="gt-issue-number gt-mono">#{issue.number}</span>
        </h3>

        <div className="gt-issue-labels">
          {shownLabels.map(label => (
            <span key={label} className={`gt-chip${highlight(label) ? " gt-chip--accent" : ""}`} title={label}>
              {label}
            </span>
          ))}
          {hiddenLabels > 0 && (
            <span className="gt-chip" title={issue.labels.slice(MAX_LABELS).join(", ")}>+{hiddenLabels}</span>
          )}
          {isDiscussion
            ? <span className="gt-status gt-status--info">Unanswered Q&amp;A</span>
            : <QuestStatus s={issue.prStatus} />}
        </div>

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
      </div>

      <div className="gt-quest-reward">
        <span className="gt-quest-xp" title={`XP for ${isDiscussion ? "an accepted answer" : "a merged pull request"}`}>+{reward.xp} XP</span>
        <span className="gt-quest-badge">
          {contested ? "already being fixed" : <><span className="gt-ico" aria-hidden="true">{reward.emoji}</span>{reward.badge} +1</>}
        </span>
        <a
          href={issue.htmlUrl}
          target="_blank"
          rel="noreferrer"
          className={`gt-btn gt-btn--sm ${contested ? "gt-btn--secondary" : "gt-btn--primary"}`}
          title={isDiscussion ? "Open the discussion on GitHub" : "Open the issue on GitHub and comment to claim it"}
        >
          {isDiscussion ? "Answer it ↗" : contested ? "View PRs ↗" : "Take quest ↗"}
        </a>
      </div>
    </article>
  );
}
