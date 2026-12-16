import { describe, it, expect } from 'vitest';
import { rarityForRepo, computeXP, levelInfo, xpForLevel, titleForLevel, questReward, XP, STAR_XP_CAP } from '../../src/lib/quest';
import { badgeResultsFromUnifiedApi } from '../../src/lib/github/badges';

const results = (o: Partial<{ merged: number; answers: number; pair: number; stars: number; yolo: number; sponsor: number }>) =>
  badgeResultsFromUnifiedApi({
    pullShark: { count: o.merged ?? 0 },
    pairExtraordinaire: { count: o.pair ?? 0 },
    starstruck: { maxStars: o.stars ?? 0, repoName: 'demo' },
    galaxyBrain: { answerCount: o.answers ?? 0 },
    yolo: { count: o.yolo ?? 0, isEarned: (o.yolo ?? 0) > 0 },
    publicSponsor: { isEarned: (o.sponsor ?? 0) > 0, sponsoringCount: o.sponsor ?? 0 },
    rateLimit: null,
  });

describe('rarityForRepo', () => {
  it('maps star counts to rarity bands', () => {
    expect(rarityForRepo(0, true)).toBe('common');
    expect(rarityForRepo(999, true)).toBe('common');
    expect(rarityForRepo(1_000, true)).toBe('rare');
    expect(rarityForRepo(10_000, true)).toBe('epic');
    expect(rarityForRepo(50_000, true)).toBe('legendary');
  });

  it('is unknown when repo stats are missing (guest REST fallback)', () => {
    expect(rarityForRepo(0, false)).toBe('unknown');
  });
});

describe('questReward', () => {
  it('matches the XP weights used for the profile', () => {
    expect(questReward(false).xp).toBe(XP.mergedPR);
    expect(questReward(true).xp).toBe(XP.acceptedAnswer);
  });
});

describe('computeXP', () => {
  it('is zero for a brand-new account', () => {
    expect(computeXP(results({}))).toBe(0);
  });

  it('adds activity and badge tiers with the advertised weights', () => {
    // 2 merged PRs → Pull Shark base tier; 2 answers → Galaxy Brain base tier (it needs 2)
    const xp = computeXP(results({ merged: 2, answers: 2 }));
    expect(xp).toBe(2 * XP.mergedPR + 2 * XP.acceptedAnswer + 2 * XP.badgeTier);
  });

  it('caps the star contribution', () => {
    const big = computeXP(results({ stars: 200_000 }));
    const capped = computeXP(results({ stars: STAR_XP_CAP }));
    expect(big).toBe(capped + (results({ stars: 200_000 }).find(r => r.key === 'starstruck')!.tierResult.tier
      - results({ stars: STAR_XP_CAP }).find(r => r.key === 'starstruck')!.tierResult.tier) * XP.badgeTier);
  });
});

describe('levelInfo', () => {
  it('starts at level 1 with 0 XP', () => {
    const l = levelInfo(0);
    expect(l.level).toBe(1);
    expect(l.percent).toBe(0);
    expect(l.toNext).toBe(xpForLevel(2));
  });

  it('levels up exactly at the threshold', () => {
    expect(levelInfo(xpForLevel(7) - 1).level).toBe(6);
    expect(levelInfo(xpForLevel(7)).level).toBe(7);
  });

  it('reports progress inside the level', () => {
    const mid = (xpForLevel(5) + xpForLevel(6)) / 2;
    const l = levelInfo(mid);
    expect(l.level).toBe(5);
    expect(l.percent).toBe(50);
  });

  it('survives junk input', () => {
    expect(levelInfo(-50).level).toBe(1);
    expect(levelInfo(Number.NaN).level).toBe(1);
  });

  it('gives titles by level band', () => {
    expect(titleForLevel(1)).toBe('Wanderer');
    expect(titleForLevel(7)).toBe('Merge Knight');
    expect(titleForLevel(99)).toBe('Open Source Legend');
  });

  it("does not count Pair Extraordinaire, which GitTrek cannot verify", () => {
    // pair: 10 would be Bronze on GitHub; GitTrek must not turn an unverifiable number into XP
    expect(computeXP(results({ pair: 10 }))).toBe(0);
  });

  it("a Silver-tier Pull Shark profile (262 public merged PRs) scores 262 PRs + 3 tiers", () => {
    expect(computeXP(results({ merged: 262 }))).toBe(262 * XP.mergedPR + 3 * XP.badgeTier);
  });
});
