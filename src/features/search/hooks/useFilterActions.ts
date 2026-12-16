"use client";

import { useCallback } from "react";
import { useSearch } from "../context/SearchContext";
import { useUrlSync } from "./useUrlSync";
import { DEFAULT, sanitizeDraft, type FilterDraft } from "../types";

/** Shared "run this search" / "reset everything" actions for the filter panel, toolbar and empty state. */
export function useFilterActions() {
  const { setDraft, setApplied, setCurrentPage, setCursorHistory, hideLinkedPRs, setHideLinkedPRs } = useSearch();
  const { syncUrlFromDraft } = useUrlSync();

  const apply = useCallback((next: FilterDraft, hidePRs: boolean = hideLinkedPRs) => {
    const sanitized = sanitizeDraft(next);
    setDraft(sanitized);
    setApplied(sanitized);
    setCurrentPage(1);
    setCursorHistory([null]);
    syncUrlFromDraft(sanitized, hidePRs);
  }, [hideLinkedPRs, setApplied, setCurrentPage, setCursorHistory, setDraft, syncUrlFromDraft]);

  const reset = useCallback(() => {
    setHideLinkedPRs(false);
    apply({ ...DEFAULT, text: "" }, false);
    window.history.replaceState(null, "", "/"); // defaults need no query string
  }, [apply, setHideLinkedPRs]);

  return { apply, reset };
}
