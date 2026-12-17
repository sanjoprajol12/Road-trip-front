import type { Destination, RideRoute, RoadReport } from '../fixtures/types';
import { ageInDays, FRESHNESS_POLICY } from '../utils/freshness';
import { DEFAULT_RULES, TERRAIN_FIT } from './rules';
import type {
  Catalogue,
  Confidence,
  Exclusion,
  ExclusionReason,
  Factor,
  Missing,
  Preferences,
  Reason,
  Recommendation,
  RecommendationResult,
  Relaxation,
  RuleSet,
  Tradeoff,
} from './types';

// Deterministic, explainable ranking (PRODUCT_REQUIREMENTS §3). No AI, no network, no hidden inputs:
// the same preferences, catalogue, rules and date always give the same answer. Unknown data is never treated
// as safe or as a good value: it either excludes the candidate (safety) or costs it score (everything else).

const SAFETY: ReadonlySet<ExclusionReason> = new Set([
  'confirmed_closure',
  'beyond_experience',
  'difficulty_unknown',
  'unpaved_surface',
  'surface_unknown',
  'travel_time_unknown',
]);

export const isSafetyExclusion = (reason: ExclusionReason) => SAFETY.has(reason);

type Verdict =
  { excluded: ExclusionReason } | { excluded?: undefined; route: RideRoute | null; roundTripDays: number };

function judge(d: Destination, route: RideRoute | null, p: Preferences): Verdict {
  if (route?.confirmedClosure) return { excluded: 'confirmed_closure' };
  if (p.experience === 'beginner') {
    if (d.difficulty === null) return { excluded: 'difficulty_unknown' };
    if (d.difficulty === 'demanding') return { excluded: 'beyond_experience' };
  }
  if (p.surface === 'paved_only') {
    if (!route || route.segments.some((s) => s.surface === null)) return { excluded: 'surface_unknown' };
    if (route.segments.some((s) => s.surface !== 'paved')) return { excluded: 'unpaved_surface' };
  }
  const oneWay = d.access[p.start].days;
  if (oneWay === null) return { excluded: 'travel_time_unknown' };
  if (!d.seasons.includes(p.season)) return { excluded: 'out_of_season' };
  const roundTripDays = oneWay * 2;
  if (roundTripDays > p.days) return { excluded: 'too_many_days' };
  if (d.costEstimateNpr !== null && d.costEstimateNpr > p.budgetNpr) return { excluded: 'over_budget' };
  return { route, roundTripDays };
}

function reportSignals(reports: RoadReport[], now: number) {
  const recent = reports.filter((r) => ageInDays(r.observedOn, now) <= FRESHNESS_POLICY.freshDays);
  const bySegment = new Map<string, Set<string>>();
  for (const r of recent) {
    const set = bySegment.get(r.segmentId) ?? new Set<string>();
    set.add(r.condition === 'good' ? 'good' : 'problem');
    bySegment.set(r.segmentId, set);
  }
  return {
    noRecent: recent.length === 0,
    conflicting: [...bySegment.values()].some((s) => s.size > 1),
    flagged: reports.some((r) => r.trust === 'flagged'),
  };
}

function confidenceLabel(value: number): Confidence {
  if (value >= 0.75) return 'high';
  if (value >= 0.5) return 'medium';
  return 'low';
}

function rank(
  d: Destination,
  route: RideRoute | null,
  roundTripDays: number,
  p: Preferences,
  reports: RoadReport[],
  rules: RuleSet,
  now: number,
): Recommendation {
  const reasons: Reason[] = [{ code: 'in_season' }];
  const tradeoffs: Tradeoff[] = [];
  const missing: Missing[] = [];

  const time = Math.min(1, roundTripDays / p.days);
  reasons.push({ code: 'fits_days', needed: roundTripDays, available: p.days });
  if (roundTripDays === p.days) tradeoffs.push({ code: 'uses_most_days' });

  let budget = rules.missingValue;
  if (d.costEstimateNpr === null) missing.push('cost');
  else {
    budget = 1 - 0.5 * (d.costEstimateNpr / p.budgetNpr);
    reasons.push({ code: 'within_budget', costNpr: d.costEstimateNpr });
    if (d.costEstimateNpr >= p.budgetNpr * 0.85) tradeoffs.push({ code: 'close_to_budget' });
  }

  const matched = p.interests.filter((i) => d.interests.includes(i));
  // Cold start: no interests chosen ranks every candidate the same on this factor.
  const interest = p.interests.length ? matched.length / p.interests.length : 0.5;
  if (matched.length) reasons.push({ code: 'interest_match', interests: matched });

  let terrain = rules.missingValue;
  if (d.difficulty === null) missing.push('difficulty');
  else {
    terrain = TERRAIN_FIT[p.experience][d.difficulty];
    if (terrain >= 0.9) reasons.push({ code: 'suits_experience' });
  }
  if (p.motorcycle === 'scooter' && route?.segments.some((s) => s.surface === 'gravel')) {
    terrain *= 0.5;
    tradeoffs.push({ code: 'scooter_on_gravel' });
  }
  if (!route) missing.push('route');

  const signals = reportSignals(route ? reports.filter((r) => r.routeSlug === route.slug) : [], now);
  if (signals.noRecent) tradeoffs.push({ code: 'no_recent_reports' });
  if (signals.conflicting) tradeoffs.push({ code: 'conflicting_reports' });
  if (signals.flagged) tradeoffs.push({ code: 'flagged_report' });
  const confidence = Math.max(
    0,
    1 - 0.3 * missing.length - (signals.noRecent ? 0.2 : 0) - (signals.conflicting ? 0.1 : 0),
  );

  const factors: Record<Factor, number> = { time, budget, interest, terrain, confidence };
  const weights = rules.weights;
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const weighted = (Object.keys(factors) as Factor[]).reduce((sum, f) => sum + factors[f] * weights[f], 0);
  return {
    destination: d,
    route,
    score: Math.round((weighted / totalWeight) * 100),
    factors,
    reasons,
    tradeoffs,
    missing,
    confidence: confidenceLabel(confidence),
  };
}

const CONFIDENCE_ORDER: Record<Confidence, number> = { high: 0, medium: 1, low: 2 };

function relaxationsFor(excluded: Exclusion[], catalogue: Catalogue, p: Preferences): Relaxation[] {
  const out: Relaxation[] = [];
  const byReason = (r: ExclusionReason) => excluded.filter((e) => e.reason === r).map((e) => e.destination);
  const days = byReason('too_many_days')
    .map((d) => (d.access[p.start].days ?? Infinity) * 2)
    .filter(Number.isFinite);
  if (days.length) out.push({ code: 'more_days', days: Math.min(...days) });
  const costs = byReason('over_budget')
    .map((d) => d.costEstimateNpr)
    .filter((c): c is number => c !== null);
  if (costs.length) out.push({ code: 'higher_budget', budgetNpr: Math.min(...costs) });
  const seasonal = byReason('out_of_season');
  const season = catalogue.destinations
    .filter((d) => seasonal.includes(d))
    .flatMap((d) => d.seasons)
    .sort()[0];
  if (season) out.push({ code: 'other_season', season });
  return out;
}

export function recommend(
  p: Preferences,
  catalogue: Catalogue,
  rules: RuleSet = DEFAULT_RULES,
  now = Date.now(),
): RecommendationResult {
  const recommendations: Recommendation[] = [];
  const excluded: Exclusion[] = [];
  for (const d of catalogue.destinations) {
    if (!d.published) continue; // never shown, never explained: a guest may not know it exists
    const route = catalogue.routes.find((r) => r.destinationSlug === d.slug && r.start === p.start) ?? null;
    const verdict = judge(d, route, p);
    if (verdict.excluded) excluded.push({ destination: d, reason: verdict.excluded });
    else
      recommendations.push(rank(d, verdict.route, verdict.roundTripDays, p, catalogue.reports, rules, now));
  }
  recommendations.sort(
    (a, b) =>
      b.score - a.score ||
      CONFIDENCE_ORDER[a.confidence] - CONFIDENCE_ORDER[b.confidence] ||
      a.destination.name.localeCompare(b.destination.name),
  );
  return {
    rulesVersion: rules.version,
    recommendations,
    excluded,
    relaxations: recommendations.length ? [] : relaxationsFor(excluded, catalogue, p),
  };
}
