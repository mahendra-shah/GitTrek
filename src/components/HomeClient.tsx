"use client";

import { useEffect, useState, Suspense } from "react";

import { SearchProvider, useSearch } from "../features/search/context/SearchContext";
import { useUrlSync } from "../features/search/hooks/useUrlSync";
import { FilterPanel } from "../features/search/components/FilterPanel";
import { SearchControls } from "../features/search/components/SearchControls";
import { ResultsFeed } from "../features/search/components/ResultsFeed";
import { PresetBar } from "../features/search/components/PresetBar";
import { countActiveFilters } from "../features/search/types";

// Lays out the filter sidebar (a bottom sheet on mobile) next to the results.
function SearchLayout() {
  const { draft, hideLinkedPRs } = useSearch();
  const [filterOpen, setFilterOpen] = useState(false);
  const activeFilterCount = countActiveFilters(draft, hideLinkedPRs);

  // Escape closes the mobile sheet; lock page scroll while it is open.
  useEffect(() => {
    if (!filterOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFilterOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [filterOpen]);

  return (
    <section id="find" className="gt-container gt-finder" aria-labelledby="gt-find-title">
      <div className="gt-finder-head">
        <div className="gt-hide-sm">
          <h2 id="gt-find-title">Quest board</h2>
          <p>Open issues from repos that pass your quest log, each checked for rival PRs.</p>
        </div>
        <PresetBar />
      </div>

      {filterOpen && <div className="gt-filter-overlay" onClick={() => setFilterOpen(false)} aria-hidden="true" />}

      <div className="gt-layout-grid">
        <aside
          className={`gt-filter-aside${filterOpen ? " open" : ""}`}
          aria-label="Search filters"
        >
          <div className="gt-filter-inner gt-panel">
            <FilterPanel onClose={filterOpen ? () => setFilterOpen(false) : undefined} />
          </div>
        </aside>

        <div style={{ minWidth: 0 }}>
          <SearchControls
            onOpenFilters={() => setFilterOpen(true)}
            activeFilterCount={activeFilterCount}
            filtersOpen={filterOpen}
          />
          <ResultsFeed />
        </div>
      </div>
    </section>
  );
}

function HomeClientContent() {
  const { getInitialState } = useUrlSync();
  const { draft, hideLinkedPRs } = getInitialState();

  // Filters from the URL must drive the first search too, not just pre-fill the panel.
  return (
    <SearchProvider initialState={{ draft, applied: draft, hideLinkedPRs }}>
      <SearchLayout />
    </SearchProvider>
  );
}

export function HomeClient() {
  return (
    <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
      <HomeClientContent />
    </Suspense>
  );
}
