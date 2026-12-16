"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Check, CircleHelp, Link2, Lock, SearchX, TriangleAlert, Loader2, X } from "lucide-react";
import { useSearch } from "../context/SearchContext";
import { describeActiveFilters, type ActiveFilter } from "../types";
import { useFilterActions } from "../hooks/useFilterActions";
import { IssueCard, IssueItem } from "../../../components/IssueCard";
import { Pagination } from "../../../components/Pagination";
import { useSession } from "@/hooks/useSession";
import { SITE_AI_CONTEXT, SITE_CAREER_HOOK } from "../../../lib/site-copy";

type SearchResponse = {
  total_count: number;
  filtered_out: number;
  items: IssueItem[];
  hasMore: boolean;
  endCursor: string | null;
  warnings: string[];
  rate_limit: { limit: number | null; remaining: number | null; reset: number | null } | null;
  quality_applied?: boolean;
  __resultType?: "issue" | "discussion";
};

type SortKey = "created" | "updated" | "comments" | "stars";

const SORTS: { val: SortKey; label: string; hint: string }[] = [
  { val: "created", label: "Newest", hint: "Most recently opened first" },
  { val: "updated", label: "Updated", hint: "Most recently active first" },
  { val: "comments", label: "Comments", hint: "Sort by number of comments" },
  { val: "stars", label: "Stars", hint: "Sorts the issues on this page by repo stars (GitHub can't sort issue search by stars)" },
];

/** Widest possible search that keeps the current type and keyword. */
const EMPTY_PATCH = {
  languages: [], labels: [], noAssignee: false, zeroComments: false,
  minStars: 0, maxStars: null, minForks: 0, maxForks: null, repoPushedDays: 365,
  activeMaintainer: false, hasContributing: false, onlyOrgs: false, pairingRequested: false, org: "",
};

function sortValue(issue: IssueItem, sort: SortKey): number {
  switch (sort) {
    case "created": return new Date(issue.createdAt).getTime();
    case "updated": return new Date(issue.updatedAt).getTime();
    case "stars": return issue.repository.stars;
    default: return issue.comments;
  }
}

function SkeletonCard({ i }: { i: number }) {
  return (
    <div className="gt-issue" style={{ display: "flex", flexDirection: "column", gap: 12, animation: "none" }} aria-hidden="true">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flex: 1 }}>
          <div className="gt-skel" style={{ width: 18, height: 18 }} />
          <div className="gt-skel" style={{ width: `${28 + (i % 3) * 10}%`, height: 12 }} />
        </div>
        <div className="gt-skel" style={{ width: 92, height: 26, borderRadius: 7 }} />
      </div>
      <div className="gt-skel" style={{ width: `${62 + (i % 2) * 18}%`, height: 16 }} />
      <div style={{ display: "flex", gap: 6 }}>
        <div className="gt-skel" style={{ width: 70, height: 22, borderRadius: 999 }} />
        <div className="gt-skel" style={{ width: 96, height: 22, borderRadius: 999 }} />
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <div className="gt-skel" style={{ width: 44, height: 12 }} />
        <div className="gt-skel" style={{ width: 44, height: 12 }} />
        <div className="gt-skel" style={{ width: 56, height: 12 }} />
      </div>
    </div>
  );
}

export function ResultsFeed() {
  const {
    applied,
    currentPage, setCurrentPage,
    cursorHistory, setCursorHistory,
    sort, setSort,
    order, setOrder,
    hideLinkedPRs, setHideLinkedPRs,
    setIsSearching,
    setQualityApplied,
  } = useSearch();
  const { apply, reset } = useFilterActions();
  const [copied, setCopied] = useState(false);
  const { user, isLoading: sessionLoading, isGuest, hydrated } = useSession();

  const [legendOpen, setLegendOpen] = useState(false);
  const cursor = cursorHistory[currentPage - 1] ?? null;
  const perPage = isGuest ? 10 : 20;
  const noun = applied.contributionType === "discussion" ? "discussions" : "quests";

  const searchQuery = useQuery<SearchResponse>({
    queryKey: ["search", applied, currentPage, cursor, sort, order, user?.login ?? null],
    queryFn: async () => {
      const r = await fetch("/api/github/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...applied,
          sort,
          order,
          type: applied.contributionType,
          labels: applied.contributionType === "discussion" ? [] : applied.labels,
          perPage,
          page: currentPage,
          cursor,
          viewerLogin: user?.login,
        }),
      });
      if (!r.ok) {
        const body = await r.json().catch(() => null) as { error?: string } | null;
        throw new Error(body?.error ?? "search_failed");
      }
      const data = (await r.json()) as Omit<SearchResponse, "__resultType">;
      return { ...data, __resultType: applied.contributionType };
    },
    enabled: !sessionLoading,
    staleTime: 60_000,
    placeholderData: (prev) => {
      if (!prev) return undefined;
      const p = prev as SearchResponse;
      return p.__resultType === applied.contributionType ? prev : undefined;
    },
  });

  // Keep global context aware of searching state so buttons can be disabled.
  useEffect(() => {
    setIsSearching(searchQuery.isFetching);
  }, [searchQuery.isFetching, setIsSearching]);

  const qualityApplied = searchQuery.data ? searchQuery.data.quality_applied !== false : null;
  useEffect(() => {
    setQualityApplied(qualityApplied);
  }, [qualityApplied, setQualityApplied]);

  const removeFilter = (f: ActiveFilter) => {
    if (f.removesHideLinkedPRs) {
      setHideLinkedPRs(false);
      apply(applied, false);
    } else if (f.remove) {
      apply({ ...applied, ...f.remove });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked (e.g. insecure context) — nothing useful to do */
    }
  };

  const resetPagination = () => {
    setCurrentPage(1);
    setCursorHistory([null]);
  };

  const handlePageChange = (page: number) => {
    if (page > currentPage && searchQuery.data?.endCursor) {
      const h = [...cursorHistory];
      h[currentPage] = searchQuery.data.endCursor;
      setCursorHistory(h);
    }
    setCurrentPage(page);
    document.getElementById("find")?.scrollIntoView({ behavior: "smooth" });
  };

  const items = searchQuery.data?.items ?? [];
  const hidingPRs = hideLinkedPRs && !isGuest && applied.contributionType === "issue";
  const hiddenByPRs = hidingPRs ? items.filter(i => i.prStatus.status !== "safe").length : 0;
  const activeFilters = describeActiveFilters(applied, hidingPRs);
  // Copy before sorting: Array#sort mutates, and `items` is React Query's cached array.
  const displayedIssues = (hidingPRs ? items.filter(i => i.prStatus.status === "safe") : [...items])
    .sort((a, b) => {
      const d = sortValue(a, sort) - sortValue(b, sort);
      return order === "asc" ? d : -d;
    });

  const totalPages = searchQuery.data
    ? Math.min(50, Math.ceil(searchQuery.data.total_count / perPage))
    : 1;
  const loading = !hydrated || searchQuery.isFetching;
  const warnings = searchQuery.data?.warnings ?? [];

  return (
    <>
      <div className="gt-results-meta">
        <span className={`gt-results-count${loading ? " gt-results-count--busy" : ""}`} aria-live="polite">
          {loading ? (
            <><Loader2 size={13} style={{ animation: "gt-spin 1s linear infinite" }} /> Scouting {noun}…</>
          ) : searchQuery.data ? (
            `${searchQuery.data.total_count.toLocaleString()} ${noun} found`
            + (searchQuery.data.filtered_out ? ` · ${searchQuery.data.filtered_out} skipped by guild filters` : "")
            + (hiddenByPRs ? ` · ${hiddenByPRs} hidden with PRs` : "")
          ) : ""}
        </span>

        <div className="gt-sort">
          <div className="gt-segmented" role="group" aria-label="Sort by">
            {SORTS.map(({ val, label, hint }) => (
              <button
                key={val}
                type="button"
                title={hint}
                aria-pressed={sort === val}
                onClick={() => { setSort(val); resetPagination(); }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="gt-btn gt-btn--secondary gt-btn--sm gt-btn--icon"
            onClick={() => setOrder(order === "desc" ? "asc" : "desc")}
            title={order === "desc" ? "Descending: click for ascending" : "Ascending: click for descending"}
            aria-label={`Sort order: ${order === "desc" ? "descending" : "ascending"}`}
          >
            {order === "desc" ? <ArrowDownWideNarrow size={15} /> : <ArrowUpNarrowWide size={15} />}
          </button>
          <button
            type="button"
            className="gt-btn gt-btn--secondary gt-btn--sm gt-btn--icon"
            onClick={copyLink}
            title="Copy a link to this exact search"
            aria-label={copied ? "Link copied" : "Copy link to this search"}
            style={copied ? { color: "var(--gt-safe-text)" } : undefined}
          >
            {copied ? <Check size={15} /> : <Link2 size={15} />}
          </button>
          <button
            type="button"
            className="gt-btn gt-btn--secondary gt-btn--sm gt-btn--icon"
            onClick={() => setLegendOpen(v => !v)}
            aria-expanded={legendOpen}
            aria-controls="gt-pr-legend"
            title="What do the quest statuses mean?"
            aria-label="Quest status legend"
            style={legendOpen ? { color: "var(--gt-primary-text)", borderColor: "var(--gt-primary-ring)" } : undefined}
          >
            <CircleHelp size={15} />
          </button>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="gt-active-filters" aria-label="Active filters">
          {activeFilters.map(f => (
            f.remove || f.removesHideLinkedPRs ? (
              <button key={f.key} type="button" className="gt-filter-chip" onClick={() => removeFilter(f)} title={`Remove filter: ${f.label}`}>
                {f.label} <X size={12} aria-hidden="true" />
              </button>
            ) : (
              <span key={f.key} className="gt-filter-chip gt-filter-chip--static">{f.label}</span>
            )
          ))}
          <button type="button" className="gt-link" style={{ fontSize: 12, marginLeft: 4 }} onClick={() => { setHideLinkedPRs(false); apply({ ...applied, ...EMPTY_PATCH }, false); }}>
            Clear all
          </button>
        </div>
      )}

      {legendOpen && (
        <div id="gt-pr-legend">
          <section aria-label="PR competition status labels" className="gt-pr-legend">
            <div className="gt-pr-legend-card">
              <span className="gt-status gt-status--safe">● Open · no PRs</span>
              <p className="gt-pr-legend-desc">No linked open PR. Safe to take before you spend deep-focus time.</p>
            </div>
            <div className="gt-pr-legend-card">
              <span className="gt-status gt-status--danger">Contested · rivals</span>
              <p className="gt-pr-legend-desc">An open PR already references this issue. Competition is likely.</p>
            </div>
            <div className="gt-pr-legend-card">
              <span className="gt-status gt-status--warn">In progress</span>
              <p className="gt-pr-legend-desc">A draft PR or linked branch exists. Proceed with caution.</p>
            </div>
          </section>
          <p style={{ fontSize: 12, color: "var(--gt-text-subtle)", margin: "0 0 14px", lineHeight: 1.55 }}>
            {SITE_AI_CONTEXT} {SITE_CAREER_HOOK}
          </p>
        </div>
      )}

      {isGuest && applied.contributionType === "issue" && (
        <div className="gt-callout">
          <Lock size={15} />
          <p>
            <strong>Guest mode:</strong>{" "}
            {qualityApplied === false
              ? "sign in to reveal each quest's rarity and rival PRs, and to apply repo filters (stars, forks, last push)."
              : "sign in to see which quests already have rival PRs."}
            <span className="gt-hide-sm"> You get {perPage}{" "}results per page.</span>
          </p>
          <a href="/api/auth/login" className="gt-btn gt-btn--primary gt-btn--sm">Sign in</a>
        </div>
      )}

      {hydrated && searchQuery.isError && (
        <div className="gt-callout gt-callout--danger" role="alert">
          <TriangleAlert size={15} />
          <p>
            {searchQuery.error.message !== "search_failed"
              ? searchQuery.error.message
              : "Search failed. This could be a network issue or a GitHub API rate limit. Please wait a moment and try again."}
          </p>
          <button type="button" className="gt-btn gt-btn--secondary gt-btn--sm" onClick={() => searchQuery.refetch()}>
            Retry
          </button>
        </div>
      )}

      {hydrated && !loading && warnings.length > 0 && (
        <div className="gt-callout" role="status">
          <TriangleAlert size={15} />
          <p>{warnings.join(" ")}</p>
        </div>
      )}

      {hydrated && !searchQuery.isFetching && searchQuery.data && displayedIssues.length === 0 && (
        <div className="gt-empty">
          <span className="gt-empty-icon"><SearchX size={20} /></span>
          <h3>No {noun} match these filters</h3>
          <p>Try a wider issue age, fewer labels, or a lower star minimum.</p>
          <button type="button" className="gt-btn gt-btn--secondary gt-btn--sm" onClick={reset}>Reset filters</button>
        </div>
      )}

      <div className="gt-issue-list" aria-busy={loading}>
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={`skel-${i}`} i={i} />)
          : displayedIssues.map((issue, idx) => (
              <IssueCard
                key={`${issue.id}-${issue.number}-${idx}`}
                issue={issue}
                isGuest={isGuest}
                appliedLabels={applied.labels}
                animationDelay={Math.min(idx, 10) * 0.03}
              />
            ))}
      </div>

      {hydrated && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          maxAllowedPage={isGuest ? totalPages : Math.max(cursorHistory.length, currentPage + (searchQuery.data?.endCursor ? 1 : 0))}
        />
      )}
    </>
  );
}
