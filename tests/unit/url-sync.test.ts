import { describe, it, expect } from 'vitest';
import { draftToSearchParams, parseSearchParams } from '../../src/features/search/hooks/useUrlSync';
import { DEFAULT, type FilterDraft } from '../../src/features/search/types';

const roundTrip = (d: FilterDraft, hide = false) => parseSearchParams(draftToSearchParams(d, hide));

describe('URL sync round-trip', () => {
  it('defaults serialise to an empty query string', () => {
    expect(draftToSearchParams(DEFAULT, false).toString()).toBe('');
    expect(roundTrip(DEFAULT).draft).toEqual(DEFAULT);
  });

  it('keeps values that are falsy but differ from the defaults', () => {
    const draft: FilterDraft = { ...DEFAULT, labels: [], noAssignee: false, minStars: 0, minForks: 0 };
    expect(roundTrip(draft).draft).toEqual(draft);
  });

  it('round-trips a fully customised issue search', () => {
    const draft: FilterDraft = {
      ...DEFAULT,
      text: 'flaky test',
      languages: ['TypeScript', 'Go'],
      labels: ['help wanted', 'bug'],
      zeroComments: true,
      issueAgeDays: 7,
      minStars: 50,
      maxStars: 2000,
      minForks: 10,
      maxForks: 900,
      repoPushedDays: 90,
      org: 'vercel',
      onlyOrgs: true,
      activeMaintainer: true,
      pairingRequested: true,
    };
    const { draft: back, hideLinkedPRs } = roundTrip(draft, true);
    expect(back).toEqual(draft);
    expect(hideLinkedPRs).toBe(true);
  });

  it('drops issue-only filters for discussions, matching the tab switch', () => {
    const draft: FilterDraft = { ...DEFAULT, contributionType: 'discussion', labels: [], noAssignee: false, pairingRequested: false };
    expect(roundTrip(draft).draft).toEqual(draft);
  });
});
