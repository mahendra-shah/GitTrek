export type FilterDraft = {
  text: string;
  languages: string[];
  labels: string[];
  zeroComments: boolean;
  issueAgeDays: number;
  minStars: number;
  maxStars: number | null;
  minForks: number;
  maxForks: number | null;
  repoPushedDays: number;
  noAssignee: boolean;
  hasContributing: boolean;
  org?: string;
  onlyOrgs?: boolean;
  contributionType: "issue" | "discussion";
  activeMaintainer: boolean;
  pairingRequested: boolean;
};

export const EMPTY_FILTERS: FilterDraft = {
  text: "",
  languages: [],
  labels: [],
  zeroComments: false,
  issueAgeDays: 30,
  minStars: 0,
  maxStars: null,
  minForks: 0,
  maxForks: null,
  repoPushedDays: 365,
  noAssignee: false,
  hasContributing: false,
  org: "",
  onlyOrgs: false,
  contributionType: "issue",
  activeMaintainer: false,
  pairingRequested: false,
};

export const DEFAULT: FilterDraft = {
  text: "",
  languages: [],
  labels: ["good first issue"],
  zeroComments: false,
  issueAgeDays: 30,
  minStars: 500,
  maxStars: null,
  minForks: 100,
  maxForks: null,
  repoPushedDays: 30,
  noAssignee: true,
  hasContributing: false,
  org: "",
  onlyOrgs: false,
  contributionType: "issue",
  activeMaintainer: false,
  pairingRequested: false,
};

export const COMMON_LABELS = [
  "good first issue","help wanted","bug","enhancement","documentation",
  "beginner friendly","easy","first-timers-only","up-for-grabs","hacktoberfest","feature request",
];
export const COMMON_LANGUAGES = [
  "JavaScript","TypeScript","Python","Go","Rust","Java","C++","C",
  "Ruby","PHP","Kotlin","Swift","C#","Shell","HTML","CSS","Vue","Dart",
  "Objective-C","Scala","Haskell","Lua","Perl","Elixir","Clojure"
];

export const STARS_MAX = 100_000;
export const FORKS_MAX = 50_000;

export type ActiveFilter = {
  key: string;
  label: string;
  /** Patch that removes this filter. Absent = informational chip (e.g. issue age has no "any"). */
  remove?: Partial<FilterDraft>;
  /** Removing toggles the "No PR in progress" view filter, which lives outside the draft. */
  removesHideLinkedPRs?: boolean;
};

const compact = (n: number) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(n));
const range = (min: number, max: number | null) =>
  max === null ? `${compact(min)}+` : `${compact(min)}–${compact(max)}`;

/** Human-readable list of what is narrowing the search, in display order. */
export function describeActiveFilters(d: FilterDraft, hideLinkedPRs: boolean): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  const isIssue = d.contributionType === "issue";

  if (d.text.trim()) out.push({ key: "text", label: `“${d.text.trim()}”`, remove: { text: "" } });
  for (const lang of d.languages) {
    out.push({ key: `lang:${lang}`, label: lang, remove: { languages: d.languages.filter(l => l !== lang) } });
  }
  if (isIssue) {
    for (const label of d.labels) {
      out.push({ key: `label:${label}`, label, remove: { labels: d.labels.filter(l => l !== label) } });
    }
    if (d.noAssignee) out.push({ key: "noAssignee", label: "Unassigned", remove: { noAssignee: false } });
  }
  if (d.zeroComments) out.push({ key: "zeroComments", label: "No replies", remove: { zeroComments: false } });
  if (isIssue && hideLinkedPRs) out.push({ key: "hidePRs", label: "No PR in progress", removesHideLinkedPRs: true });
  if (isIssue) {
    if (d.minStars > 0 || d.maxStars !== null) {
      out.push({ key: "stars", label: `★ ${range(d.minStars, d.maxStars)}`, remove: { minStars: 0, maxStars: null } });
    }
    if (d.minForks > 0 || d.maxForks !== null) {
      out.push({ key: "forks", label: `${range(d.minForks, d.maxForks)} forks`, remove: { minForks: 0, maxForks: null } });
    }
    if (d.activeMaintainer) {
      out.push({ key: "active", label: "Pushed this week", remove: { activeMaintainer: false } });
    } else if (d.repoPushedDays < 365) {
      out.push({ key: "pushed", label: `Pushed ≤ ${d.repoPushedDays}d`, remove: { repoPushedDays: 365 } });
    }
    if (d.hasContributing) out.push({ key: "contrib", label: "Has CONTRIBUTING", remove: { hasContributing: false } });
    if (d.onlyOrgs) out.push({ key: "orgs", label: "Org repos", remove: { onlyOrgs: false } });
    if (d.pairingRequested) out.push({ key: "pairing", label: "Pairing wanted", remove: { pairingRequested: false } });
  }
  if (d.org?.trim()) out.push({ key: "org", label: `org:${d.org.trim()}`, remove: { org: "" } });
  return out;
}

export function countActiveFilters(draft: FilterDraft, hideLinkedPRs: boolean): number {
  return describeActiveFilters(draft, hideLinkedPRs).length;
}

/** One-click starting points. `hideLinkedPRs` is only honoured for signed-in users. */
export const PRESETS: { id: string; label: string; hint: string; draft: FilterDraft }[] = [
  {
    id: "starter",
    label: "Good first quests",
    hint: "The default: beginner-labelled issues in healthy, popular repos",
    draft: DEFAULT,
  },
  {
    id: "fresh",
    label: "Fresh drops",
    hint: "Opened this week, zero comments: be the first one there",
    draft: { ...DEFAULT, issueAgeDays: 7, zeroComments: true },
  },
  {
    id: "big",
    label: "Big guilds",
    hint: "Epic and Legendary quests: 10k+ star repos looking for help",
    draft: { ...DEFAULT, labels: ["good first issue", "help wanted"], minStars: 10_000, minForks: 1_000, issueAgeDays: 90 },
  },
  {
    id: "answer",
    label: "Help the village",
    hint: "Unanswered Q&A discussions: progress toward Galaxy Brain",
    draft: { ...DEFAULT, contributionType: "discussion", labels: [], noAssignee: false, zeroComments: true },
  },
];

/** True when two drafts describe the same search (used for presets and the "unsaved changes" state). */
export function sameSearch(a: FilterDraft, b: FilterDraft): boolean {
  return JSON.stringify(sanitizeDraft(a)) === JSON.stringify(sanitizeDraft(b));
}

function clampRange(min: number, max: number | null, limit: number): [number, number | null] {
  const lo = Math.max(0, Math.min(min, limit));
  const hi = max === null ? null : Math.max(0, Math.min(max, limit));
  return hi !== null && lo > hi ? [hi, lo] : [lo, hi];
}

/** Clamp star/fork ranges to their limits and swap them if min > max. */
export function sanitizeDraft(draft: FilterDraft): FilterDraft {
  const [minStars, maxStars] = clampRange(draft.minStars, draft.maxStars, STARS_MAX);
  const [minForks, maxForks] = clampRange(draft.minForks, draft.maxForks, FORKS_MAX);
  return { ...draft, minStars, maxStars, minForks, maxForks };
}
