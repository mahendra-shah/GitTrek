import { SPONSOR_URL } from "../site-copy";
import type { UnifiedBadgeApiJson } from "@/lib/github/fetch-unified-badges";

export type Trackability = "high" | "medium" | "none";

export type BadgeKey =
  | "pullShark"
  | "starstruck"
  | "pairExtraordinaire"
  | "galaxyBrain"
  | "yolo"
  | "quickdraw"
  | "publicSponsor";

export type BadgeConfigEntry = {
  /** Sorted ascending list of thresholds per tier. */
  tiers: readonly number[];
  /** Confidence level of the calculation. */
  trackable: Trackability;
  /** Whether the count is an approximation. */
  estimated: boolean;
  /** Human-readable name. */
  label: string;
  /** Short emoji for the badge. */
  emoji: string;
  /** Actual GitHub badge image URL */
  image?: string;
  /** The specific action noun shown in the Focus coaching text, e.g. "merged PRs", "stars" */
  contributionNoun: string;
  /** Short description shown on the badge card below the title. */
  description: string;
  /** Why this calculation might be inaccurate (shown in the "What breaks this?" section). */
  caveat: string;
};

export const BADGE_CONFIG: Record<BadgeKey, BadgeConfigEntry> = {
  pullShark: {
    tiers: [2, 16, 128, 1024],
    trackable: "high",
    estimated: false,
    label: "Pull Shark",
    emoji: "🦈",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/pull-shark-default.png",
    contributionNoun: "merged PRs",
    description: "Earned by merging pull requests into public repositories. Each merged PR counts toward unlocking higher tiers.",
    caveat: "Only counts public merged PRs. Private repository contributions are not visible to the API.",
  },
  starstruck: {
    tiers: [16, 128, 512, 4096],
    trackable: "high",
    estimated: false,
    label: "Starstruck",
    emoji: "🌟",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/starstruck-default.png",
    contributionNoun: "stars on your best repo",
    description: "Awarded when a repository you own accumulates stars. Based on your single highest-starred public repository.",
    caveat: "Awarded per repository, not total stars. This tool checks your highest-starred public repo only. Private repo stars are not counted.",
  },
  pairExtraordinaire: {
    tiers: [1, 10, 24, 48],
    // GitHub's search has no co-author filter, and the real count includes private repositories that
    // GitTrek cannot see, so we don't pretend to know it.
    trackable: "none",
    estimated: false,
    label: "Pair Extraordinaire",
    emoji: "👥",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/pair-extraordinaire-default.png",
    contributionNoun: "co-authored PRs",
    description: "Awarded for co-authored commits on pull requests that get merged. GitHub can see this; GitTrek can't, because GitHub's public API has no way to search co-authors and your private repositories count too. Check the badge on your GitHub profile.",
    caveat: "Not verifiable from public data. GitHub counts co-authored commits (the Co-authored-by trailer) on merged PRs, including private repositories.",
  },
  galaxyBrain: {
    tiers: [2, 8, 16, 32],
    trackable: "high",
    estimated: false,
    label: "Galaxy Brain",
    emoji: "🧠",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/galaxy-brain-default.png",
    contributionNoun: "accepted answers",
    description: "Awarded for having answers marked as accepted in GitHub Discussions. Answer Q&A threads in public repositories to earn it.",
    caveat: "Only counts accepted answers in public GitHub Discussions. Private repository discussions are not accessible.",
  },
  yolo: {
    tiers: [1],
    trackable: "medium",
    estimated: true,
    label: "YOLO",
    emoji: "🤞",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/yolo-default.png",
    contributionNoun: "no-review merges",
    description: "Earned by merging a pull request without a code review. Intended as a fun badge — best used on personal or demo projects.",
    caveat: "GitHub's exact criteria for 'merged without review' is not publicly documented. This is an estimate based on PRs with no review events.",
  },
  quickdraw: {
    tiers: [1],
    trackable: "none",
    estimated: false,
    label: "Quickdraw",
    emoji: "⚡",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/quickdraw-default.png",
    contributionNoun: "quick contributions",
    description: "Awarded for closing an issue or PR within 5 minutes of opening it. GitHub shows it on your profile, but its API doesn't expose it, so GitTrek can't see it.",
    caveat: "Cannot be tracked via the GitHub API. Requires scanning timestamps of all PRs and issues, which exceeds practical API rate limits.",
  },
  publicSponsor: {
    tiers: [1],
    trackable: "high",
    estimated: false,
    label: "Public Sponsor",
    emoji: "💖",
    image: "https://raw.githubusercontent.com/Schweinepriester/github-profile-achievements/main/images/public-sponsor-default.png",
    contributionNoun: "public sponsorships",
    description: "Earned by publicly sponsoring an open source developer or project through GitHub Sponsors.",
    caveat: "Only detects public sponsorships. Private sponsorships are not visible.",
  },
} as const;

// Tier names by index (0 = not earned, 1-4 = tier levels).
// GitHub has four levels: the plain "base" badge, then Bronze, Silver and Gold. The numbers you see
// on a profile (x2, x3, x4) are the tier index, so tier 3 is Silver. There is no Platinum.
export const TIER_LABELS = ["Not earned", "Base", "Bronze", "Silver", "Gold"] as const;
export type TierLabel = (typeof TIER_LABELS)[number];

export const LOOP_URLS: Partial<Record<BadgeKey, string>> = {
  pullShark: "/?labels=good+first+issue&noAssignee=true&zeroComments=true&hideLinkedPRs=true",
  galaxyBrain: "/?discussions=true&zeroComments=true",
  yolo: "/?labels=bug&noAssignee=true&hideLinkedPRs=true",
  starstruck: "/?minStars=1000",
  publicSponsor: SPONSOR_URL,
};

export type TierResult = {
  /** 0 = not earned, 1-4 = tier achieved */
  tier: 0 | 1 | 2 | 3 | 4;
  tierLabel: TierLabel;
  current: number;
  /** The threshold for the NEXT tier, or null if already maxed. */
  nextThreshold: number | null;
  /** How many more needed to reach next tier. 0 if maxed. */
  needed: number;
  /** 0–100 percentage progress toward next tier. 100 if maxed. */
  percentToNext: number;
  isMaxed: boolean;
};

export function calculateTier(count: number, thresholds: readonly number[]): TierResult {
  const sorted = [...thresholds].sort((a, b) => a - b);

  // Find the highest tier achieved
  let tier: 0 | 1 | 2 | 3 | 4 = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (count >= sorted[i]) {
      tier = (i + 1) as 1 | 2 | 3 | 4;
    }
  }

  const isMaxed = tier === sorted.length;

  if (isMaxed) {
    return {
      tier,
      tierLabel: TIER_LABELS[tier],
      current: count,
      nextThreshold: null,
      needed: 0,
      percentToNext: 100,
      isMaxed: true,
    };
  }

  const nextThreshold = sorted[tier]; // sorted[tier] is the NEXT tier's threshold
  const prevThreshold = tier === 0 ? 0 : sorted[tier - 1];
  const rangeSize = nextThreshold - prevThreshold;
  const progress = count - prevThreshold;
  const percentToNext = rangeSize > 0 ? Math.min(100, Math.round((progress / rangeSize) * 100)) : 0;

  return {
    tier,
    tierLabel: TIER_LABELS[tier],
    current: count,
    nextThreshold,
    needed: Math.max(0, nextThreshold - count),
    percentToNext,
    isMaxed: false,
  };
}

export type BadgeResult = {
  key: BadgeKey;
  config: BadgeConfigEntry;
  tierResult: TierResult;
};

/** Maps GET /api/github/badges JSON to dashboard rows (keep order in sync with BadgeDashboard). */
export function badgeResultsFromUnifiedApi(json: UnifiedBadgeApiJson): BadgeResult[] {
  return [
    {
      key: "pullShark",
      config: BADGE_CONFIG.pullShark,
      tierResult: calculateTier(json.pullShark?.count ?? 0, BADGE_CONFIG.pullShark.tiers),
    },
    {
      key: "pairExtraordinaire",
      config: BADGE_CONFIG.pairExtraordinaire,
      tierResult: calculateTier(json.pairExtraordinaire?.count ?? 0, BADGE_CONFIG.pairExtraordinaire.tiers),
    },
    {
      key: "starstruck",
      config: BADGE_CONFIG.starstruck,
      tierResult: calculateTier(json.starstruck?.maxStars ?? 0, BADGE_CONFIG.starstruck.tiers),
    },
    {
      key: "galaxyBrain",
      config: BADGE_CONFIG.galaxyBrain,
      tierResult: calculateTier(json.galaxyBrain?.answerCount ?? 0, BADGE_CONFIG.galaxyBrain.tiers),
    },
    {
      key: "yolo",
      config: BADGE_CONFIG.yolo,
      tierResult: calculateTier(json.yolo?.count ?? 0, BADGE_CONFIG.yolo.tiers),
    },
    {
      key: "publicSponsor",
      config: BADGE_CONFIG.publicSponsor,
      tierResult: calculateTier(json.publicSponsor?.sponsoringCount ?? 0, BADGE_CONFIG.publicSponsor.tiers),
    },
    {
      key: "quickdraw",
      config: BADGE_CONFIG.quickdraw,
      tierResult: calculateTier(0, BADGE_CONFIG.quickdraw.tiers),
    },
  ];
}

/** Closest to next tier among trackable, non-maxed badges. */
export function findFocusBadge(results: BadgeResult[]): BadgeResult | null {
  const candidates = results.filter(
    (r) => r.config.trackable !== "none" && !r.tierResult.isMaxed
  );
  if (candidates.length === 0) return null;

  return candidates.reduce((best, current) =>
    current.tierResult.percentToNext > best.tierResult.percentToNext ? current : best
  );
}

export type ShareableCardData = {
  username: string;
  avatarUrl: string;
  earnedBadges: Array<{
    key: BadgeKey;
    label: string;
    emoji: string;
    image?: string;
    tierLabel: TierLabel;
  }>;
  focusBadge: {
    label: string;
    emoji: string;
    image?: string;
    needed: number;
    nextTierLabel: TierLabel;
  } | null;
  /** Hero badge for downloadable share card (highest tier among earned, trackable badges). */
  featuredBadge: {
    key: BadgeKey;
    label: string;
    emoji: string;
    image?: string;
    tierLabel: TierLabel;
    tier: number;
    current: number;
    nextThreshold: number | null;
    percentToNext: number;
    isMaxed: boolean;
    contributionNoun: string;
  } | null;
};

/** Highest showcase badge for the downloadable card (earned + trackable only). */
export function pickFeaturedBadgeForShareCard(results: BadgeResult[]): BadgeResult | null {
  const earned = results.filter((r) => r.tierResult.tier > 0 && r.config.trackable !== "none");
  if (earned.length === 0) return null;
  return earned.reduce((best, r) => {
    if (r.tierResult.tier > best.tierResult.tier) return r;
    if (
      r.tierResult.tier === best.tierResult.tier &&
      r.tierResult.percentToNext > best.tierResult.percentToNext
    ) {
      return r;
    }
    return best;
  });
}

/** Pick the badge to feature in Open Graph previews (earned only; else Pull Shark at tier 0). */
export function pickTopBadgeForOpenGraph(results: BadgeResult[]): BadgeResult {
  const earned = results.filter((r) => r.tierResult.tier > 0);
  if (earned.length === 0) {
    const fallback = results.find((r) => r.key === "pullShark");
    return fallback ?? results[0];
  }
  return earned.reduce((best, r) => {
    if (r.tierResult.tier > best.tierResult.tier) return r;
    if (
      r.tierResult.tier === best.tierResult.tier &&
      r.tierResult.percentToNext > best.tierResult.percentToNext
    ) {
      return r;
    }
    return best;
  });
}

export function buildShareableCardData(
  username: string,
  avatarUrl: string,
  results: BadgeResult[]
): ShareableCardData {
  const earnedBadges = results
    .filter((r) => r.tierResult.tier > 0)
    .map((r) => ({
      key: r.key,
      label: r.config.label,
      emoji: r.config.emoji,
      image: r.config.image,
      tierLabel: r.tierResult.tierLabel,
    }));

  const focus = findFocusBadge(results);
  const focusBadge = focus
    ? {
        label: focus.config.label,
        emoji: focus.config.emoji,
        image: focus.config.image,
        needed: focus.tierResult.needed,
        nextTierLabel: TIER_LABELS[focus.tierResult.tier + 1] as TierLabel,
      }
    : null;

  const featured = pickFeaturedBadgeForShareCard(results);
  const featuredBadge = featured
    ? {
        key: featured.key,
        label: featured.config.label,
        emoji: featured.config.emoji,
        image: featured.config.image,
        tierLabel: featured.tierResult.tierLabel,
        tier: featured.tierResult.tier,
        current: featured.tierResult.current,
        nextThreshold: featured.tierResult.nextThreshold,
        percentToNext: featured.tierResult.percentToNext,
        isMaxed: featured.tierResult.isMaxed,
        contributionNoun: featured.config.contributionNoun,
      }
    : null;

  return { username, avatarUrl, earnedBadges, focusBadge, featuredBadge };
}
