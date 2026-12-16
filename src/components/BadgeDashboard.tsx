"use client";

import { useState } from "react";
import { Lock, RefreshCw, TriangleAlert, UserX } from "lucide-react";
import {
  findFocusBadge,
  buildShareableCardData,
  LOOP_URLS,
  TIER_LABELS,
  type BadgeResult,
} from "@/lib/github/badges";
import { TrophyCard, TrophyCardSkeleton } from "@/components/TrophyCard";
import { GitHubIcon } from "@/components/icons";
import { useBadges } from "@/hooks/useBadges";
import { computeXP, levelInfo, XP_FORMULA_TEXT } from "@/lib/quest";

type Props = {
  username: string;
  isOwnProfile: boolean;
};

const RING_R = 46;
const RING_C = 2 * Math.PI * RING_R;

function count(results: BadgeResult[], key: BadgeResult["key"]) {
  return results.find(r => r.key === key)?.tierResult.current ?? 0;
}

/** Highlight the badge named in ?highlight= (used by shared links). Read once on mount. */
function useHighlightKey() {
  const [key] = useState<string | null>(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("highlight")
  );
  return key;
}

function ProfileHeader({ username, isOwnProfile, results, refreshing, onRefresh }: {
  username: string; isOwnProfile: boolean; results: BadgeResult[]; refreshing: boolean; onRefresh: () => void;
}) {
  const lvl = levelInfo(computeXP(results));
  const earned = results.filter(r => r.config.trackable !== "none" && r.tierResult.tier > 0).length;
  const total = results.filter(r => r.config.trackable !== "none").length;
  const stats = [
    { v: count(results, "pullShark"), l: "merged PRs" },
    { v: count(results, "galaxyBrain"), l: "accepted answers" },
    { v: count(results, "yolo"), l: "no-review merges" },
    { v: count(results, "starstruck"), l: "★ on best repo" },
  ];

  return (
    <section className="gt-profile" aria-label={`${username}'s level`}>
      <div className="gt-ring" title={XP_FORMULA_TEXT}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="gt-ring-grad" x1="0" x2="1">
              <stop offset="0" stopColor="#22d3ee" />
              <stop offset=".5" stopColor="#a78bfa" />
              <stop offset="1" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={RING_R} fill="none" stroke="var(--gt-border-strong)" strokeWidth="6" />
          <circle
            cx="50" cy="50" r={RING_R} fill="none" stroke="url(#gt-ring-grad)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={RING_C} strokeDashoffset={RING_C * (1 - lvl.percent / 100)}
          />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://github.com/${username}.png?size=160`} alt="" />
        <span className="gt-lvl">LV {lvl.level}</span>
      </div>

      <div style={{ minWidth: 0 }}>
        <h2>
          <a href={`https://github.com/${username}`} target="_blank" rel="noopener noreferrer">@{username}</a>
        </h2>
        <span className="gt-profile-title gt-px">
          ◆ {lvl.title.toUpperCase()} · {earned} OF {total} VERIFIABLE BADGES
        </span>
        <span className="gt-xpbar" role="progressbar" aria-valuenow={lvl.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${lvl.percent}% to level ${lvl.level + 1}`}>
          <i style={{ width: `${lvl.percent}%` }} />
        </span>
        <div className="gt-profile-xprow">
          <span title={XP_FORMULA_TEXT}>{lvl.xp.toLocaleString()} XP ⓘ</span>
          <span>
            {lvl.toNext.toLocaleString()} XP to level {lvl.level + 1}
            {lvl.nextTitle !== lvl.title && <> · &ldquo;{lvl.nextTitle}&rdquo;</>}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={onRefresh} disabled={refreshing} className="gt-btn gt-btn--secondary gt-btn--sm" id="badge-refresh-btn">
            <RefreshCw size={13} style={{ animation: refreshing ? "gt-spin 1s linear infinite" : "none" }} aria-hidden="true" />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
          <span style={{ fontSize: 12, color: "var(--gt-text-subtle)" }}>
            {isOwnProfile ? "Your profile" : "Public profile"} · public activity only
          </span>
        </div>
      </div>

      <div className="gt-pstats">
        {stats.map(s => (
          <div key={s.l} className="gt-ps"><b>{s.v.toLocaleString()}</b><small>{s.l}</small></div>
        ))}
      </div>
    </section>
  );
}

function NextUnlock({ focus }: { focus: BadgeResult }) {
  const { config, tierResult, key } = focus;
  const next = tierResult.tier < 4 ? TIER_LABELS[tierResult.tier + 1] : "";
  const target = tierResult.tier === 0 ? "earn it" : `reach ${next}`;
  const url = LOOP_URLS[key];
  const external = url?.startsWith("http");
  return (
    <section className="gt-spot" aria-label="Next unlock">
      <span className={`gt-medal gt-medal--lg gt-medal--${Math.max(1, tierResult.tier + 1) as 1 | 2 | 3 | 4}`} aria-hidden="true">
        {config.emoji}
      </span>
      <div style={{ minWidth: 0 }}>
        <span className="gt-spot-kicker gt-px">NEXT UNLOCK · CLOSEST TO A NEW TIER</span>
        <h3>{config.label}: {tierResult.needed.toLocaleString()} more {config.contributionNoun}</h3>
        <p>{tierResult.current.toLocaleString()} so far. {tierResult.needed.toLocaleString()} more to {target} ({tierResult.percentToNext}% there).</p>
        <span className="gt-xpbar"><i style={{ width: `${tierResult.percentToNext}%` }} /></span>
      </div>
      {url && (
        <a href={url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="gt-btn gt-btn--gold">
          {key === "publicSponsor" ? "♥ SPONSOR" : key === "galaxyBrain" ? "ANSWER Q&A" : key === "starstruck" ? "EXPLORE" : "FIND QUESTS"}
        </a>
      )}
    </section>
  );
}

export function BadgeDashboard({ username, isOwnProfile }: Props) {
  const highlightKey = useHighlightKey();
  const { data: results, error, isFetching, refetch } = useBadges(username);

  if (error?.kind === "not_found") {
    return (
      <div className="gt-state-card" style={{ borderStyle: "dashed" }}>
        <span className="gt-empty-icon" aria-hidden="true"><UserX size={20} /></span>
        <h2>User not found</h2>
        <p>
          We couldn&apos;t find a GitHub user called <strong>@{username}</strong>. They may have changed
          their username, or it might be an organization rather than a person.
        </p>
      </div>
    );
  }

  if (error?.kind === "auth") {
    return (
      <div className="gt-state-card">
        <span className="gt-empty-icon" aria-hidden="true"><Lock size={20} /></span>
        <h2>Sign in to open the Trophy room</h2>
        <p>
          Badge progress comes from GitHub&apos;s GraphQL API, which needs a GitHub login. Sign in once and you
          can look up any public profile, including <strong>@{username}</strong>.
        </p>
        <a href="/api/auth/login" className="gt-btn gt-btn--primary">
          <GitHubIcon size={14} /> Sign in with GitHub
        </a>
      </div>
    );
  }

  if (error) {
    const rate = error.kind === "rate";
    return (
      <div className="gt-state-card gt-state-card--danger" role="alert">
        <span className="gt-empty-icon" aria-hidden="true"><TriangleAlert size={20} /></span>
        <h2>{rate ? "Too many lookups" : "Couldn't load badges"}</h2>
        <p>
          {rate
            ? "GitHub's API rate limit was hit. Wait a minute and try again, or sign in to use your own quota."
            : "GitHub's API returned an error. This is usually temporary."}
        </p>
        <button type="button" className="gt-btn gt-btn--secondary" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  if (!results) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }} aria-busy="true">
        <div className="gt-profile" aria-hidden="true">
          <div className="gt-skel" style={{ width: 100, height: 100, borderRadius: "50%" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="gt-skel" style={{ width: "40%", height: 22 }} />
            <div className="gt-skel" style={{ width: "60%", height: 12 }} />
          </div>
        </div>
        <div className="gt-trophies">
          {Array.from({ length: 6 }).map((_, i) => <TrophyCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const focus = findFocusBadge(results);
  const shareCardData = buildShareableCardData(username, `https://github.com/${username}.png?size=128`, results);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <ProfileHeader
        username={username}
        isOwnProfile={isOwnProfile}
        results={results}
        refreshing={isFetching}
        onRefresh={() => refetch()}
      />

      {focus && <NextUnlock focus={focus} />}

      <div className="gt-trophies">
        {results.map(badge => (
          <TrophyCard
            key={badge.key}
            badge={badge}
            loopUrl={LOOP_URLS[badge.key] ?? null}
            username={username}
            isHighlighted={badge.key === highlightKey}
            shareCardData={shareCardData}
          />
        ))}
      </div>

      <p style={{ fontSize: 12, color: "var(--gt-text-subtle)", textAlign: "center", margin: "4px 0 0", lineHeight: 1.6 }}>
        Counts use <strong>public activity only</strong>, so your GitHub profile may show more badges or higher tiers
        (private repositories count there, and Quickdraw and Pair Extraordinaire can&apos;t be read from the public API).
        Tier thresholds are community-verified, not officially documented by GitHub.
        Level and XP are GitTrek&apos;s own scoring. {XP_FORMULA_TEXT}
      </p>
    </div>
  );
}
