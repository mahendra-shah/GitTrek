"use client";

import { Flame, Sparkles, Star, MessagesSquare } from "lucide-react";
import { useSearch } from "../context/SearchContext";
import { useFilterActions } from "../hooks/useFilterActions";
import { PRESETS, sameSearch } from "../types";

const ICONS = { starter: Sparkles, fresh: Flame, big: Star, answer: MessagesSquare } as const;

/** One-click starting points; the active one is highlighted when the applied search matches it. */
export function PresetBar() {
  const { applied, hideLinkedPRs, setHideLinkedPRs } = useSearch();
  const { apply } = useFilterActions();

  return (
    <div className="gt-presets" role="group" aria-label="Quick searches">
      {PRESETS.map(p => {
        const Icon = ICONS[p.id as keyof typeof ICONS] ?? Sparkles;
        const active = !hideLinkedPRs && sameSearch(applied, p.draft);
        return (
          <button
            key={p.id}
            type="button"
            className="gt-preset"
            aria-pressed={active}
            title={p.hint}
            onClick={() => {
              setHideLinkedPRs(false);
              apply({ ...p.draft, text: "" }, false);
            }}
          >
            <Icon size={14} aria-hidden="true" />
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
