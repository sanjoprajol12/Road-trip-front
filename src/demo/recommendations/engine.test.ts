import { describe, expect, it } from 'vitest';
import type { Destination, RideRoute, RoadReport } from '../fixtures/types';
import { isSafetyExclusion, recommend } from './engine';
import type { Catalogue, Preferences } from './types';

// PRODUCT_REQUIREMENTS §3 test list: cold start, tight budget, impossible constraints, stale and conflicting
// data, unauthorised candidates, ties, missing values and unsafe route exclusion.

const NOW = Date.parse('2026-12-07T06:00:00Z');
const daysAgo = (n: number) => new Date(NOW - n * 86_400_000).toISOString().slice(0, 10);

function dest(slug: string, over: Partial<Destination> = {}): Destination {
  return {
    slug,
    name: slug.toUpperCase(),
    province: 'P',
    district: 'D',
    summary: '',
    altitudeM: 1000,
    interests: ['culture'],
    seasons: ['autumn'],
    difficulty: 'easy',
    costEstimateNpr: 10_000,
    access: { kathmandu: { days: 1, distanceKm: 100 }, pokhara: { days: 1, distanceKm: 100 } },
    position: { lat: 28, lon: 84 },
    routeSlugs: [`r-${slug}`],
    permit: 'none',
    nearby: [],
    reviewedOn: daysAgo(1),
    published: true,
    ...over,
  };
}
function route(slug: string, over: Partial<RideRoute> = {}): RideRoute {
  return {
    slug: `r-${slug}`,
    name: slug,
    destinationSlug: slug,
    start: 'kathmandu',
    summary: '',
    difficulty: 'easy',
    seasons: ['autumn'],
    segments: [{ id: `${slug}-1`, from: 'A', to: 'B', distanceKm: 100, surface: 'paved', climbM: 0 }],
    ridingHours: 3,
    alternatives: [],
    confirmedClosure: false,
    ...over,
  };
}
function report(slug: string, age: number, over: Partial<RoadReport> = {}): RoadReport {
  return {
    id: `${slug}-${age}`,
    routeSlug: `r-${slug}`,
    segmentId: `${slug}-1`,
    observedOn: daysAgo(age),
    author: 'x',
    trust: 'unverified',
    condition: 'good',
    summary: '',
    motorcycle: '',
    ...over,
  };
}
const prefs = (over: Partial<Preferences> = {}): Preferences => ({
  start: 'kathmandu',
  days: 4,
  budgetNpr: 20_000,
  experience: 'intermediate',
  interests: [],
  surface: 'mixed_ok',
  season: 'autumn',
  motorcycle: 'standard',
  ...over,
});
const run = (c: Catalogue, p = prefs()) => recommend(p, c, undefined, NOW);
const slugs = (r: ReturnType<typeof run>) => r.recommendations.map((x) => x.destination.slug);

describe('recommendation engine', () => {
  it('cold start: with no interests every candidate gets the neutral interest value', () => {
    const r = run({ destinations: [dest('a'), dest('b')], routes: [route('a'), route('b')], reports: [] });
    expect(r.recommendations).toHaveLength(2);
    expect(r.recommendations.every((x) => x.factors.interest === 0.5)).toBe(true);
  });

  it('never returns or explains an unpublished candidate', () => {
    const r = run({
      destinations: [dest('hidden', { published: false })],
      routes: [route('hidden')],
      reports: [],
    });
    expect(r.recommendations).toEqual([]);
    expect(r.excluded).toEqual([]);
  });

  it('excludes a confirmed closure even when everything else fits, and never relaxes it', () => {
    const r = run({
      destinations: [dest('a')],
      routes: [route('a', { confirmedClosure: true })],
      reports: [],
    });
    expect(r.excluded.map((e) => e.reason)).toEqual(['confirmed_closure']);
    expect(r.relaxations).toEqual([]);
    expect(isSafetyExclusion('confirmed_closure')).toBe(true);
  });

  it('keeps beginners off demanding or unknown-difficulty routes without offering to relax it', () => {
    const r = run(
      {
        destinations: [dest('hard', { difficulty: 'demanding' }), dest('unknown', { difficulty: null })],
        routes: [route('hard'), route('unknown')],
        reports: [],
      },
      prefs({ experience: 'beginner' }),
    );
    expect(r.excluded.map((e) => e.reason).sort()).toEqual(['beyond_experience', 'difficulty_unknown']);
    expect(r.relaxations).toEqual([]);
  });

  it('paved only: excludes gravel and mixed roads, and roads whose surface nobody recorded', () => {
    const gravel = route('g', {
      segments: [{ id: 'g-1', from: 'A', to: 'B', distanceKm: 5, surface: 'gravel', climbM: 0 }],
    });
    const unknown = route('u', {
      segments: [{ id: 'u-1', from: 'A', to: 'B', distanceKm: 5, surface: null, climbM: 0 }],
    });
    const r = run(
      { destinations: [dest('g'), dest('u'), dest('p')], routes: [gravel, unknown, route('p')], reports: [] },
      prefs({ surface: 'paved_only' }),
    );
    expect(slugs(r)).toEqual(['p']);
    expect(r.excluded.map((e) => e.reason).sort()).toEqual(['surface_unknown', 'unpaved_surface']);
  });

  it('tight budget: an honest empty answer with the smallest budget that would work', () => {
    const r = run(
      {
        destinations: [dest('a', { costEstimateNpr: 15_000 }), dest('b', { costEstimateNpr: 12_000 })],
        routes: [route('a'), route('b')],
        reports: [],
      },
      prefs({ budgetNpr: 5_000 }),
    );
    expect(r.recommendations).toEqual([]);
    expect(r.relaxations).toEqual([{ code: 'higher_budget', budgetNpr: 12_000 }]);
  });

  it('impossible constraints: no candidate, and only non-safety relaxations are offered', () => {
    const r = run(
      {
        destinations: [
          dest('far', {
            access: { kathmandu: { days: 3, distanceKm: null }, pokhara: { days: 3, distanceKm: null } },
          }),
          dest('hard', { difficulty: 'demanding' }),
        ],
        routes: [route('far'), route('hard')],
        reports: [],
      },
      prefs({ days: 2, experience: 'beginner' }),
    );
    expect(r.recommendations).toEqual([]);
    expect(r.relaxations).toEqual([{ code: 'more_days', days: 6 }]);
  });

  it('missing cost costs score and confidence but is never filled with a number', () => {
    const r = run({
      destinations: [dest('known'), dest('unknown', { costEstimateNpr: null })],
      routes: [route('known'), route('unknown')],
      reports: [report('known', 2), report('unknown', 2)],
    });
    const unknown = r.recommendations.find((x) => x.destination.slug === 'unknown')!;
    expect(unknown.missing).toEqual(['cost']);
    expect(unknown.reasons.some((x) => x.code === 'within_budget')).toBe(false);
    expect(slugs(r)).toEqual(['known', 'unknown']);
    expect(unknown.confidence).not.toBe('high');
  });

  it('stale, conflicting and flagged reports are surfaced as trade-offs', () => {
    const r = run({
      destinations: [dest('old'), dest('mixed'), dest('flag')],
      routes: [route('old'), route('mixed'), route('flag')],
      reports: [
        report('old', 140),
        report('mixed', 3),
        report('mixed', 5, { condition: 'muddy' }),
        report('flag', 2, { trust: 'flagged', condition: 'blocked' }),
      ],
    });
    const codes = (s: string) =>
      r.recommendations.find((x) => x.destination.slug === s)!.tradeoffs.map((t) => t.code);
    expect(codes('old')).toContain('no_recent_reports');
    expect(codes('mixed')).toContain('conflicting_reports');
    expect(codes('flag')).toContain('flagged_report');
  });

  it('breaks ties deterministically (confidence, then name) and gives the same order every time', () => {
    const c: Catalogue = {
      destinations: [dest('zeta'), dest('alpha')],
      routes: [route('zeta'), route('alpha')],
      reports: [report('zeta', 1), report('alpha', 1)],
    };
    const first = slugs(run(c));
    expect(first).toEqual(['alpha', 'zeta']);
    expect(slugs(run(c))).toEqual(first);
  });

  it('records the rule version and keeps every factor between 0 and 1', () => {
    const r = run({ destinations: [dest('a')], routes: [route('a')], reports: [] });
    expect(r.rulesVersion).toMatch(/^demo-/);
    for (const v of Object.values(r.recommendations[0]!.factors)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});
