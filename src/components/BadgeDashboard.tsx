"use client";

import { useEffect, useState, useCallback } from "react";
import {
  findFocusBadge,
  badgeResultsFromUnifiedApi,
  buildShareableCardData,
  LOOP_URLS,
  type BadgeResult,
} from "@/lib/github/badges";
import type { UnifiedBadgeApiJson } from "@/lib/github/fetch-unified-badges";
import { BadgeCard, BadgeCardSkeleton } from "@/components/BadgeCard";
import { FocusBadge } from "@/components/FocusBadge";
import { GitHubIcon } from "@/components/icons";
import { Lock, RefreshCw, TriangleAlert, UserX } from "lucide-react";

type Props = {
  username: string;
  isOwnProfile: boolean;
};

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function readCache(key: string): BadgeResult[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw) as { data: BadgeResult[]; ts: number };
    if (Date.now() - ts > CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: BadgeResult[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // localStorage may be full or disabled — fail silently
  }
}

export function BadgeDashboard({ username, isOwnProfile }: Props) {
  const cacheKey = `gittrek-badges-v2-${username}`;

  const [results, setResults] = useState<BadgeResult[] | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [highlightKey] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return params.get("highlight");
    }
    return null;
  });
  /** null = ok; "auth" = no token available (guest without bot token); "rate" = rate limited; "error" = anything else */
  const [fetchError, setFetchError] = useState<null | "auth" | "rate" | "error">(null);

  const fetchAll = useCallback(
    async (forceRefresh = false) => {
      setNotFound(false);
      setFetchError(null);
      setIsRefreshing(true);

      if (!forceRefresh) {
        const cached = readCache(cacheKey);
        if (cached) {
          setResults(cached);
          setIsRefreshing(false);
          return;
        }
      }

      setResults(null);
      const res = await fetch(`/api/github/badges?username=${encodeURIComponent(username)}`);

      if (res.status === 404) {
        setNotFound(true);
        setIsRefreshing(false);
        return;
      }

      if (!res.ok) {
        setFetchError(res.status === 401 ? "auth" : res.status === 429 ? "rate" : "error");
        setIsRefreshing(false);
        return;
      }

      const json = (await res.json()) as UnifiedBadgeApiJson;

      const newResults = badgeResultsFromUnifiedApi(json);

      setResults(newResults);

      if (isOwnProfile) {
        writeCache(cacheKey, newResults);
      }

      setIsRefreshing(false);
    },
    [username, isOwnProfile, cacheKey]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAll(false);
  }, [fetchAll]);

  if (notFound) {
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

  if (fetchError === "auth") {
    return (
      <div className="gt-state-card">
        <span className="gt-empty-icon" aria-hidden="true"><Lock size={20} /></span>
        <h2>Sign in to look up badges</h2>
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

  if (fetchError) {
    const rate = fetchError === "rate";
    return (
      <div className="gt-state-card gt-state-card--danger" role="alert">
        <span className="gt-empty-icon" aria-hidden="true"><TriangleAlert size={20} /></span>
        <h2>{rate ? "Too many lookups" : "Couldn't load badges"}</h2>
        <p>
          {rate
            ? "GitHub's API rate limit was hit. Wait a minute and try again, or sign in to use your own quota."
            : "GitHub's API returned an error. This is usually temporary."}
        </p>
        <button type="button" className="gt-btn gt-btn--secondary" onClick={() => fetchAll(true)}>
          Try again
        </button>
      </div>
    );
  }

  if (!results) {
    return (
      <div style={{ columnWidth: 340, columnGap: 14 }} aria-hidden="true">
        {Array.from({ length: 7 }).map((_, i) => (
          <BadgeCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const focus = findFocusBadge(results);
  const avatarUrl = `https://github.com/${username}.png?size=128`;
  const shareCardData = buildShareableCardData(username, avatarUrl, results);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="gt-panel" style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://github.com/${username}.png?size=96`}
          alt=""
          width={44}
          height={44}
          className="gt-avatar"
          style={{ width: 44, height: 44 }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 16, fontWeight: 600, color: "var(--gt-text)" }}
          >
            @{username}
          </a>
          <div style={{ fontSize: 12, color: "var(--gt-text-subtle)", marginTop: 2 }}>
            {isOwnProfile ? "Your profile · cached for 1 hour" : "Public profile"}
          </div>
        </div>

        <button
          id="badge-refresh-btn"
          type="button"
          onClick={() => fetchAll(true)}
          disabled={isRefreshing}
          title="Refresh badge progress"
          className="gt-btn gt-btn--secondary gt-btn--sm"
        >
          <RefreshCw size={13} style={{ animation: isRefreshing ? "gt-spin 1s linear infinite" : "none" }} />
          {isRefreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {focus && <FocusBadge focusBadge={focus} />}

      <div style={{ columnWidth: 340, columnGap: 14 }}>
        {results.map((badge, idx) => (
          <BadgeCard
            key={badge.key}
            badge={badge}
            loopUrl={LOOP_URLS[badge.key] ?? null}
            username={username}
            isHighlighted={badge.key === highlightKey}
            index={idx}
            shareCardData={shareCardData}
          />
        ))}
      </div>

      <p style={{ fontSize: 12, color: "var(--gt-text-subtle)", textAlign: "center", margin: "8px 0 0", lineHeight: 1.6 }}>
        All counts are based on <strong>public activity only</strong>. Tier thresholds are community-verified,
        not officially documented by GitHub. Data cached for 1 hour —{" "}
        <button
          onClick={() => fetchAll(true)}
          className="gt-link"
          style={{ fontSize: 12 }}
        >
          refresh now
        </button>
        .
      </p>
    </div>
  );
}
