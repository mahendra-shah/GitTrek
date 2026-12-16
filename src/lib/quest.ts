/**
 * Quest-theme game layer. Everything here is derived from data GitTrek already has
 * (search results and public badge counts). No extra API calls and no stored state.
 *
 * Not to be confused with `github/badge-rarity.ts`, which estimates how rare a *badge tier*
 * is among developers. This file rates *issues* by repo popularity and turns badge counts into XP.
 */
import type { BadgeResult } from "@/lib/github/badges";

export type Rarity = "unknown" | "common" | "rare" | "epic" | "legendary";

export const RARITY_LABEL: Record<Rarity, string> = {
  unknown: "Hidden",
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

export const RARITY_ICON: Record<Rarity, string> = {
  unknown: "◆",
  common: "🔧",
  rare: "🛡️",
  epic: "📜",
  legendary: "🗡️",
};

/** Star thresholds: Common <1k · Rare 1k–10k · Epic 10k–50k · Legendary 50k+. */
export const RARITY_STAR_THRESHOLDS = { rare: 1_000, epic: 10_000, legendary: 50_000 } as const;

/**
 * Rarity from repo popularity. Guests on the anonymous REST fallback get no repo stats,
 * so rarity is "unknown" rather than a misleading "common".
 */
export function rarityForRepo(stars: number, hasRepoData: boolean): Rarity {
  if (!hasRepoData) return "unknown";
  if (stars >= RARITY_STAR_THRESHOLDS.legendary) return "legendary";
  if (stars >= RARITY_STAR_THRESHOLDS.epic) return "epic";
  if (stars >= RARITY_STAR_THRESHOLDS.rare) return "rare";
  return "common";
}

// ── XP ────────────────────────────────────────────────────────────────

export const XP = {
  mergedPR: 100,
  acceptedAnswer: 60,
  coAuthoredPR: 80,
  starOnBestRepo: 2,
  badgeTier: 150,
} as const;

/** Most stars that count toward XP, so one viral repo doesn't dwarf everything else. */
export const STAR_XP_CAP = 2_000;

/** XP a quest is worth if completed: a merged PR, or an accepted discussion answer. */
export function questReward(isDiscussion: boolean): { xp: number; badge: string; emoji: string } {
  return isDiscussion
    ? { xp: XP.acceptedAnswer, badge: "Galaxy Brain", emoji: "🧠" }
    : { xp: XP.mergedPR, badge: "Pull Shark", emoji: "🦈" };
}

function countFor(results: BadgeResult[], key: BadgeResult["key"]): number {
  const r = results.find(b => b.key === key);
  return r && r.config.trackable !== "none" ? r.tierResult.current : 0;
}

/** Total XP from public GitHub activity, using the same weights the quest cards advertise. */
export function computeXP(results: BadgeResult[]): number {
  const merged = countFor(results, "pullShark");
  const answers = countFor(results, "galaxyBrain");
  const coAuthored = countFor(results, "pairExtraordinaire");
  const stars = Math.min(countFor(results, "starstruck"), STAR_XP_CAP);
  const tiers = results
    .filter(b => b.config.trackable !== "none")
    .reduce((sum, b) => sum + b.tierResult.tier, 0);
  return (
    merged * XP.mergedPR +
    answers * XP.acceptedAnswer +
    coAuthored * XP.coAuthoredPR +
    stars * XP.starOnBestRepo +
    tiers * XP.badgeTier
  );
}

/** One-line explanation of the XP formula, for tooltips. */
export const XP_FORMULA_TEXT =
  `XP is calculated from public GitHub activity: merged PRs ×${XP.mergedPR}, accepted answers ×${XP.acceptedAnswer}, ` +
  `co-authored PRs ×${XP.coAuthoredPR}, stars on your best repo ×${XP.starOnBestRepo} (up to ${STAR_XP_CAP.toLocaleString()}), ` +
  `and ${XP.badgeTier} per badge tier.`;

// ── Levels ────────────────────────────────────────────────────────────

/** Total XP needed to reach `level` (level 1 starts at 0). Grows quadratically. */
export function xpForLevel(level: number): number {
  return 150 * (level - 1) ** 2;
}

const TITLES: [minLevel: number, title: string][] = [
  [1, "Wanderer"],
  [3, "Apprentice"],
  [5, "Bug Hunter"],
  [7, "Merge Knight"],
  [10, "Release Wizard"],
  [15, "Maintainer Mage"],
  [20, "Open Source Legend"],
];

export function titleForLevel(level: number): string {
  let title = TITLES[0][1];
  for (const [min, t] of TITLES) if (level >= min) title = t;
  return title;
}

export type LevelInfo = {
  level: number;
  title: string;
  xp: number;
  /** XP earned inside the current level. */
  intoLevel: number;
  /** XP span of the current level. */
  levelSpan: number;
  /** XP still needed for the next level. */
  toNext: number;
  /** 0–100 progress through the current level. */
  percent: number;
  nextTitle: string;
};

export function levelInfo(xp: number): LevelInfo {
  const safe = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
  let level = 1;
  while (xpForLevel(level + 1) <= safe) level++;
  const floor = xpForLevel(level);
  const ceil = xpForLevel(level + 1);
  const span = ceil - floor;
  const intoLevel = safe - floor;
  return {
    level,
    title: titleForLevel(level),
    xp: safe,
    intoLevel,
    levelSpan: span,
    toNext: ceil - safe,
    percent: Math.min(100, Math.round((intoLevel / span) * 100)),
    nextTitle: titleForLevel(level + 1),
  };
}
