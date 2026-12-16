"use client";

import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { TagInput } from "../../../components/TagInput";
import { ChevronDown, Info, Lock, RotateCcw, X } from "lucide-react";
import { useState, useId } from "react";

import { FilterDraft, COMMON_LABELS, COMMON_LANGUAGES, STARS_MAX, FORKS_MAX, countActiveFilters, sameSearch } from "../types";
import { useSearch } from "../context/SearchContext";
import { useFilterActions } from "../hooks/useFilterActions";
import { useSession } from "@/hooks/useSession";

function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  if (htmlFor) return <label htmlFor={htmlFor} className="gt-field-label">{children}</label>;
  return <span className="gt-field-label">{children}</span>;
}

function Tip({ text }: { text: string }) {
  return (
    <span title={text} className="gt-tip" aria-hidden="true">
      <Info size={12} />
    </span>
  );
}

function Select({ value, onChange, children, id }: {
  value: string | number;
  onChange: (v: string) => void;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="gt-select-wrap">
      <select id={id} value={value} onChange={e => onChange(e.target.value)} className="gt-select">
        {children}
      </select>
      <ChevronDown size={14} />
    </div>
  );
}

function Toggle({ checked, onChange, disabled, "aria-label": ariaLabel, testId }: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  "aria-label": string;
  testId?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="gt-switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      data-testid={testId}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
    />
  );
}

function RangeBlock({ label, tooltip, minVal, maxVal, maxLimit, onMinChange, onMaxChange }: {
  label: string; tooltip?: string; minVal: number; maxVal: number | null; maxLimit: number;
  onMinChange: (v: number) => void; onMaxChange: (v: number | null) => void;
}) {
  const [localMin, setLocalMin] = useState(String(minVal));
  const [localMax, setLocalMax] = useState(maxVal === null ? "" : String(maxVal));

  // Keep the text inputs in step when the value changes from outside (slider, reset).
  // Adjusting state during render avoids the extra pass a syncing effect would cause.
  const [prevMin, setPrevMin] = useState(minVal);
  const [prevMax, setPrevMax] = useState(maxVal);
  if (minVal !== prevMin) {
    setPrevMin(minVal);
    setLocalMin(String(minVal));
  }
  if (maxVal !== prevMax) {
    setPrevMax(maxVal);
    setLocalMax(maxVal === null ? "" : String(maxVal));
  }

  const parse = (v: string) => {
    const n = parseInt(v, 10);
    return Number.isNaN(n) ? null : n;
  };
  const clamp = (n: number) => Math.max(0, Math.min(n, maxLimit));

  const handleMinChange = (v: string) => {
    setLocalMin(v);
    onMinChange(parse(v) ?? 0);
  };
  const handleMaxChange = (v: string) => {
    setLocalMax(v);
    onMaxChange(v === "" ? null : parse(v));
  };
  const handleMinBlur = () => {
    const clamped = clamp(parse(localMin) ?? 0);
    onMinChange(clamped);
    setLocalMin(String(clamped));
  };
  const handleMaxBlur = () => {
    if (localMax === "") return onMaxChange(null);
    const clamped = clamp(parse(localMax) ?? 0);
    onMaxChange(clamped);
    setLocalMax(String(clamped));
  };

  const displayVal = `${minVal.toLocaleString()} – ${maxVal === null ? `${maxLimit.toLocaleString()}+` : maxVal.toLocaleString()}`;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <FieldLabel>{label}{tooltip && <Tip text={tooltip} />}</FieldLabel>
        <span className="gt-mono" style={{ fontSize: 11, color: "var(--gt-primary-text)", whiteSpace: "nowrap" }}>{displayVal}</span>
      </div>
      <div style={{ padding: "2px 6px 0", marginBottom: 14 }}>
        <Slider
          range min={0} max={maxLimit}
          step={maxLimit > 10000 ? 500 : 1}
          value={[minVal, maxVal ?? maxLimit]}
          onChange={vals => {
            if (Array.isArray(vals)) {
              onMinChange(vals[0]);
              onMaxChange(vals[1] >= maxLimit ? null : vals[1]);
            }
          }}
        />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="gt-input gt-mono"
          type="number"
          inputMode="numeric"
          value={localMin}
          onChange={e => handleMinChange(e.target.value)}
          onBlur={handleMinBlur}
          placeholder="Min"
          aria-label={`Minimum ${label}`}
        />
        <input
          className="gt-input gt-mono"
          type="number"
          inputMode="numeric"
          value={localMax}
          onChange={e => handleMaxChange(e.target.value)}
          onBlur={handleMaxBlur}
          placeholder="Any"
          aria-label={`Maximum ${label}`}
        />
      </div>
    </div>
  );
}

function FilterRow({ label, sublabel, tooltip, checked, onChange, disabled, testId }: {
  label: string; sublabel?: string; tooltip?: string;
  checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; testId?: string;
}) {
  return (
    <div className="gt-filter-row">
      <div style={{ minWidth: 0 }}>
        <span className="gt-filter-row-label">
          {label}
          {tooltip && <Tip text={tooltip} />}
        </span>
        {sublabel && <span className="gt-filter-row-sub">{sublabel}</span>}
      </div>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} aria-label={label} testId={testId} />
    </div>
  );
}

export function FilterPanel({ onClose }: { onClose?: () => void }) {
  const { draft, setDraft, applied, hideLinkedPRs, setHideLinkedPRs, isSearching, qualityApplied } = useSearch();
  const { apply, reset } = useFilterActions();
  const { isGuest, hydrated } = useSession();

  const [advancedOpen, setAdvancedOpen] = useState(false);
  const effectiveSearching = hydrated && isSearching;
  const isIssue = draft.contributionType === "issue";
  const activeCount = countActiveFilters(draft, hideLinkedPRs);
  // Edits only take effect on submit; make pending changes obvious.
  const dirty = !sameSearch(draft, applied);

  const set = (k: Partial<FilterDraft>) => setDraft(p => ({ ...p, ...k }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    apply(draft);
    onClose?.();
  };

  const ageId = useId();
  const pushedId = useId();
  const orgId = useId();

  const zeroSublabel = draft.zeroComments
    ? (isIssue ? "Only issues nobody has commented on" : "Only discussions with no replies yet")
    : undefined;

  const orgField = (
    <div>
      <FieldLabel htmlFor={orgId}>Organization<Tip text="Limit results to a specific GitHub organization, e.g. 'vercel', 'microsoft'." /></FieldLabel>
      <input
        type="text"
        id={orgId}
        className="gt-input"
        placeholder="e.g. vercel, facebook"
        value={draft.org || ""}
        onChange={e => set({ org: e.target.value })}
      />
    </div>
  );

  const submitLabel = effectiveSearching
    ? "Searching…"
    : dirty ? "Apply changes" : isIssue ? "Search quests" : "Search discussions";

  return (
    <form id="filter-panel" className="gt-filter-form" onSubmit={handleSubmit}>
      <div className="gt-filter-head">
        <span className="gt-filter-head-title gt-px">
          Quest log
          {activeCount > 0 && <span className="gt-count" aria-label={`${activeCount} active`}>{activeCount}</span>}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button type="button" onClick={reset} className="gt-btn gt-btn--ghost gt-btn--sm" title="Reset all filters to their defaults">
            <RotateCcw size={13} /> Reset
          </button>
          {onClose && (
            <button type="button" onClick={onClose} className="gt-btn gt-btn--ghost gt-btn--sm gt-btn--icon gt-mobile-only" aria-label="Close filters">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="gt-filter-scroll">
        <div>
          <FieldLabel htmlFor="languages">Languages<Tip text="Primary coding languages for the project. You can select multiple." /></FieldLabel>
          <div className="gt-input-shell">
            <TagInput
              id="languages" noun="language" value={draft.languages}
              onChange={langs => set({ languages: langs })}
              suggestions={COMMON_LANGUAGES} placeholder="e.g. TypeScript, Go"
            />
          </div>
        </div>

        {isIssue && (
          <div>
            <FieldLabel htmlFor="labels">Issue labels<Tip text="Labels assigned to the issue on GitHub. 'good first issue' is ideal for newcomers." /></FieldLabel>
            <div className="gt-input-shell">
              <TagInput
                id="labels" noun="label" value={draft.labels}
                onChange={tags => set({ labels: tags })}
                suggestions={COMMON_LABELS} placeholder="e.g. good first issue"
              />
            </div>
          </div>
        )}

        {isIssue && <div>
          <FieldLabel htmlFor={ageId}>Issue age<Tip text="How recently it was created. Newer means less competition." /></FieldLabel>
          <Select id={ageId} value={draft.issueAgeDays} onChange={v => set({ issueAgeDays: parseInt(v, 10) })}>
            <option value={7}>Under 7 days</option>
            <option value={14}>Under 14 days</option>
            <option value={30}>Under 30 days</option>
            <option value={90}>Under 90 days</option>
            <option value={365}>Under 1 year</option>
          </Select>
        </div>}

        <div className="gt-filter-section">
          <span className="gt-section-label">Availability</span>
          {isIssue && (
            <FilterRow
              label="No one assigned"
              tooltip="Only show issues that haven't been assigned to anyone yet, so you know they're still up for grabs."
              checked={draft.noAssignee}
              onChange={v => set({ noAssignee: v })}
              testId="filter-no-assignee"
            />
          )}
          <FilterRow
            label="No replies yet"
            tooltip={isIssue
              ? "Only issues with zero comments. These are the most untouched opportunities."
              : "Only discussions with zero replies. The first response could be yours."}
            sublabel={zeroSublabel}
            checked={draft.zeroComments}
            onChange={v => set({ zeroComments: v })}
          />
          {isIssue && (
            <FilterRow
              label="No PR in progress"
              sublabel={isGuest ? "Sign in to unlock" : "Hide issues someone is already fixing"}
              tooltip="Hides issues that already have an open pull request, draft, or linked branch."
              checked={!isGuest && hideLinkedPRs}
              onChange={isGuest ? () => {} : (v) => setHideLinkedPRs(v)}
              disabled={isGuest}
            />
          )}
        </div>

        {isIssue && (
          <div className="gt-filter-section">
            <span className="gt-section-label">Signals</span>
            <FilterRow
              label="Active maintainer"
              tooltip="Only repos that received a push in the last 7 days, so a maintainer is around to review your PR."
              sublabel="Repo pushed to this week"
              checked={draft.activeMaintainer}
              onChange={v => set({ activeMaintainer: v })}
            />
            <FilterRow
              label="Looking for pairing"
              tooltip="Issues where someone in the comments has asked to pair program or co-author. Helps earn the Pair Extraordinaire badge."
              sublabel="Pairing requests in comments"
              checked={draft.pairingRequested}
              onChange={v => set({ pairingRequested: v })}
            />
          </div>
        )}

        {isIssue ? (
          <div className="gt-filter-section">
            <button
              type="button"
              className="gt-disclosure"
              data-testid="advanced-filters-toggle"
              onClick={() => setAdvancedOpen(p => !p)}
              aria-expanded={advancedOpen}
              aria-controls="filter-advanced-content"
            >
              <span className="gt-section-label">Guild (repo) quality</span>
              <ChevronDown size={14} style={{ color: "var(--gt-text-subtle)", transform: advancedOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
            </button>

            {qualityApplied === false && (
              <p className="gt-filter-note">
                <Lock size={12} aria-hidden="true" /> Guest search can&apos;t read repo stats, so stars, forks, last push and
                CONTRIBUTING filters are skipped. <a href="/api/auth/login" className="gt-link">Sign in</a> to apply them.
              </p>
            )}

            {advancedOpen && (
              <div id="filter-advanced-content" style={{ display: "flex", flexDirection: "column", gap: 20, paddingTop: 4 }}>
                <RangeBlock
                  label="Repo Popularity (Stars)"
                  tooltip="More stars usually means an active community. Fewer stars means less competition."
                  minVal={draft.minStars} maxVal={draft.maxStars}
                  maxLimit={STARS_MAX}
                  onMinChange={v => set({ minStars: v })}
                  onMaxChange={v => set({ maxStars: v })}
                />

                <RangeBlock
                  label="Repo Activity (Forks)"
                  tooltip="Forks indicate how many developers are building on top of this project."
                  minVal={draft.minForks} maxVal={draft.maxForks}
                  maxLimit={FORKS_MAX}
                  onMinChange={v => set({ minForks: v })}
                  onMaxChange={v => set({ maxForks: v })}
                />

                <div>
                  <FieldLabel htmlFor={pushedId}>Last code push<Tip text="When the repo last had code committed to it. Avoids dead projects." /></FieldLabel>
                  <Select id={pushedId} value={draft.repoPushedDays} onChange={v => set({ repoPushedDays: parseInt(v, 10) })}>
                    <option value={30}>Within last 30 days</option>
                    <option value={90}>Within last 90 days</option>
                    <option value={180}>Within last 6 months</option>
                    <option value={365}>Within last year</option>
                  </Select>
                </div>

                {orgField}

                <FilterRow
                  label="Has contribution guide"
                  tooltip="Only repos with a CONTRIBUTING.md (root, .github/ or docs/). These projects actively welcome new contributors."
                  sublabel="Repo has CONTRIBUTING.md"
                  checked={draft.hasContributing}
                  onChange={v => set({ hasContributing: v })}
                />
                <FilterRow
                  label="Organization repos only"
                  tooltip="Only issues from organization-owned repos. These tend to have more rigorous review."
                  sublabel="Exclude personal projects"
                  checked={draft.onlyOrgs || false}
                  onChange={v => set({ onlyOrgs: v })}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="gt-filter-section">
            <span className="gt-section-label">Scope</span>
            {orgField}
          </div>
        )}
      </div>

      <div className="gt-filter-foot">
        <button
          type="submit"
          data-testid="search-submit-btn"
          disabled={effectiveSearching || undefined}
          className={`gt-btn gt-btn--primary gt-btn--block gt-btn--lg${dirty ? " gt-btn--pulse" : ""}`}
          style={{ cursor: effectiveSearching ? "wait" : undefined }}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
