import { describe, it, expect } from 'vitest';
import { buildIssueSearchQuery, filterByRepoQuality, ACTIVE_MAINTAINER_DAYS, type IssueSearchItem } from '../../src/lib/github/search';
import { DEFAULT, PRESETS, describeActiveFilters, countActiveFilters, sameSearch, type FilterDraft } from '../../src/features/search/types';

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const item = (pushedDays: number): IssueSearchItem => ({
  id: pushedDays, number: 1, title: 't', htmlUrl: '', createdAt: daysAgo(1), updatedAt: daysAgo(1),
  comments: 0, labels: [], owner: 'o', repo: 'r',
  repository: { fullName: 'o/r', htmlUrl: '', stars: 1000, forks: 200, pushedAt: daysAgo(pushedDays), isFork: false },
});

describe('Active maintainer filter', () => {
  it('keeps only repos pushed within the last week, tighter than the 30-day default', () => {
    const items = [item(2), item(ACTIVE_MAINTAINER_DAYS + 3), item(20)];
    const loose = filterByRepoQuality(items, { repoPushedDays: 30 });
    const strict = filterByRepoQuality(items, { repoPushedDays: 30, activeMaintainer: true });
    expect(loose.items).toHaveLength(3);
    expect(strict.items.map(i => i.id)).toEqual([2]);
  });
});

describe('GitHub boolean-operator budget', () => {
  const countOps = (q: string) => (q.match(/\bOR\b/g) ?? []).length;

  it('never exceeds 5 ORs when pairing is combined with many languages and labels', () => {
    const { query } = buildIssueSearchQuery({
      type: 'issue',
      languages: ['TypeScript', 'Go', 'Rust'],
      labels: ['good first issue', 'help wanted', 'bug'],
      pairingRequested: true,
    });
    expect(countOps(query)).toBeLessThanOrEqual(5);
    expect(query).toContain('in:comments');
  });
});

describe('active filter chips', () => {
  it('describes the default search and lets each chip be removed', () => {
    const chips = describeActiveFilters(DEFAULT, false);
    expect(chips.map(c => c.key)).toEqual(['label:good first issue', 'noAssignee', 'stars', 'forks', 'pushed']);
    expect(chips.find(c => c.key === 'stars')?.label).toBe('★ 500+');
    expect(chips.every(c => c.remove)).toBe(true);
  });

  it('only lists filters that apply to discussions', () => {
    const d: FilterDraft = { ...DEFAULT, contributionType: 'discussion', labels: [], noAssignee: false, zeroComments: true };
    expect(describeActiveFilters(d, true).map(c => c.key)).toEqual(['zeroComments']);
    expect(countActiveFilters(d, true)).toBe(1);
  });

  it('shows the PR view filter only for issues', () => {
    expect(describeActiveFilters(DEFAULT, true).some(c => c.removesHideLinkedPRs)).toBe(true);
  });
});

describe('presets', () => {
  it('the starter preset is the default search', () => {
    expect(sameSearch(PRESETS[0].draft, DEFAULT)).toBe(true);
  });

  it('presets are distinct', () => {
    for (let i = 0; i < PRESETS.length; i++) {
      for (let j = i + 1; j < PRESETS.length; j++) {
        expect(sameSearch(PRESETS[i].draft, PRESETS[j].draft)).toBe(false);
      }
    }
  });
});
