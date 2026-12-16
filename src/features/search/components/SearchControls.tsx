"use client";

import { useEffect, useRef } from "react";
import { Code2, MessagesSquare, Search, SlidersHorizontal } from "lucide-react";
import { useSearch } from "../context/SearchContext";
import { useFilterActions } from "../hooks/useFilterActions";
import { sameSearch } from "../types";

type Props = {
  onOpenFilters?: () => void;
  activeFilterCount?: number;
  filtersOpen?: boolean;
};

const TYPES = [
  { val: "issue" as const, label: "Code issues", short: "Issues", Icon: Code2, desc: "Contribute code to open source" },
  { val: "discussion" as const, label: "Discussions", short: "Discussions", Icon: MessagesSquare, desc: "Answer Q&A, earn Galaxy Brain" },
];

export function SearchControls({ onOpenFilters, activeFilterCount = 0, filtersOpen = false }: Props) {
  const { draft, setDraft, applied, setHideLinkedPRs } = useSearch();
  const { apply } = useFilterActions();
  const inputRef = useRef<HTMLInputElement>(null);
  const isDiscussion = draft.contributionType === "discussion";
  // Any unapplied edit (keyword or filter panel) surfaces a Search button right here.
  const pending = !sameSearch(draft, applied);

  // "/" focuses search, like GitHub.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const switchType = (val: "issue" | "discussion") => {
    if (val === draft.contributionType) return;
    const toDiscussion = val === "discussion";
    const updated = {
      ...draft,
      contributionType: val,
      labels: toDiscussion ? [] : draft.labels,
      noAssignee: toDiscussion ? false : draft.noAssignee,
      pairingRequested: toDiscussion ? false : draft.pairingRequested,
    };
    if (toDiscussion) setHideLinkedPRs(false);
    apply(updated, toDiscussion ? false : undefined);
  };

  return (
    <div className="gt-toolbar">
      <div className="gt-segmented" role="group" aria-label="What to search">
        {TYPES.map(({ val, label, short, Icon, desc }) => (
          <button
            key={val}
            type="button"
            title={desc}
            data-testid={`tab-${val}`}
            aria-pressed={draft.contributionType === val}
            onClick={() => switchType(val)}
          >
            <Icon size={14} />
            <span className="gt-hide-sm">{label}</span>
            <span className="gt-show-sm">{short}</span>
          </button>
        ))}
      </div>

      {onOpenFilters && (
        <button
          type="button"
          onClick={onOpenFilters}
          className="gt-btn gt-btn--secondary gt-mobile-only"
          style={{ marginLeft: "auto", height: 40 }}
          aria-expanded={filtersOpen}
          aria-controls="filter-panel"
        >
          <SlidersHorizontal size={15} />
          Filters
          {activeFilterCount > 0 && <span className="gt-count">{activeFilterCount}</span>}
        </button>
      )}

      <form
        role="search"
        className="gt-search"
        onSubmit={e => { e.preventDefault(); apply(draft); inputRef.current?.blur(); }}
      >
        <Search size={16} />
        <input
          ref={inputRef}
          id="issue-search-input"
          type="search"
          enterKeyHint="search"
          aria-label={isDiscussion ? "Search GitHub discussions" : "Search GitHub issues"}
          placeholder={isDiscussion ? "Search discussions by keyword…" : "Search issues by keyword…"}
          value={draft.text}
          onChange={e => setDraft(p => ({ ...p, text: e.target.value }))}
        />
        {pending ? (
          <button type="submit" className="gt-btn gt-btn--primary gt-btn--sm" style={{ height: 28 }} title="Run the search with your pending changes">
            Search <span aria-hidden="true">↵</span>
          </button>
        ) : (
          <kbd className="gt-kbd gt-hide-sm" aria-hidden="true" title="Press / to search">/</kbd>
        )}
      </form>
    </div>
  );
}
