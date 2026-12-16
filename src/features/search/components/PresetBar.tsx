"use client";

import { useSearch } from "../context/SearchContext";
import { useFilterActions } from "../hooks/useFilterActions";
import { PRESETS, sameSearch } from "../types";

const ICONS: Record<string, string> = { starter: "⚔️", fresh: "🔥", big: "🏰", answer: "🧠" };

/** One-click starting points; the active one is highlighted when the applied search matches it. */
export function PresetBar() {
  const { applied, hideLinkedPRs, setHideLinkedPRs } = useSearch();
  const { apply } = useFilterActions();

  return (
    <div className="gt-presets" role="group" aria-label="Quest boards">
      {PRESETS.map(p => {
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
            <span className="gt-ico" aria-hidden="true">{ICONS[p.id] ?? "⚔️"}</span>
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
