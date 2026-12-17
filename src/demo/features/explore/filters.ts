import type { Destination, Difficulty, Interest, Season, StartPoint } from '../../fixtures/types';

// Explore filters (MRN-05). A known value that breaks a filter excludes the destination; an unknown value
// keeps it (shown as "Unknown"), except difficulty: a rider asking for "easy" never gets an unrated road.
export interface ExploreFilters {
  q: string;
  start: StartPoint;
  days: number | null;
  budget: number | null;
  difficulty: Difficulty | null;
  season: Season | null;
  interests: Interest[];
}

export const EMPTY_FILTERS: ExploreFilters = {
  q: '',
  start: 'kathmandu',
  days: null,
  budget: null,
  difficulty: null,
  season: null,
  interests: [],
};

export function applyFilters(list: Destination[], f: ExploreFilters): Destination[] {
  const q = f.q.trim().toLowerCase();
  return list.filter((dest) => {
    if (q && !`${dest.name} ${dest.district} ${dest.province}`.toLowerCase().includes(q)) return false;
    const oneWay = dest.access[f.start].days;
    if (f.days !== null && oneWay !== null && oneWay * 2 > f.days) return false;
    if (f.budget !== null && dest.costEstimateNpr !== null && dest.costEstimateNpr > f.budget) return false;
    if (f.difficulty !== null && dest.difficulty !== f.difficulty) return false;
    if (f.season !== null && !dest.seasons.includes(f.season)) return false;
    if (f.interests.length && !f.interests.some((i) => dest.interests.includes(i))) return false;
    return true;
  });
}

const DIFFICULTIES: Difficulty[] = ['easy', 'moderate', 'demanding'];
const SEASONS: Season[] = ['winter', 'spring', 'monsoon', 'autumn'];
const INTERESTS: Interest[] = ['nature', 'culture', 'adventure', 'lakes', 'mountains', 'food'];

const positiveInt = (v: string | null) => {
  const n = v === null ? NaN : Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
const oneOf = <T extends string>(v: string | null, options: readonly T[]) =>
  options.find((o) => o === v) ?? null;

/** Filters live in the address, so a filtered view can be shared; anything invalid is ignored. */
export function filtersFromParams(p: URLSearchParams): ExploreFilters {
  return {
    q: p.get('q') ?? '',
    start: oneOf(p.get('start'), ['kathmandu', 'pokhara'] as const) ?? 'kathmandu',
    days: positiveInt(p.get('days')),
    budget: positiveInt(p.get('budget')),
    difficulty: oneOf(p.get('difficulty'), DIFFICULTIES),
    season: oneOf(p.get('season'), SEASONS),
    interests: (p.get('interests') ?? '')
      .split(',')
      .map((i) => oneOf(i, INTERESTS))
      .filter((i): i is Interest => i !== null),
  };
}

export function paramsFromFilters(f: ExploreFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.start !== 'kathmandu') p.set('start', f.start);
  if (f.days !== null) p.set('days', String(f.days));
  if (f.budget !== null) p.set('budget', String(f.budget));
  if (f.difficulty) p.set('difficulty', f.difficulty);
  if (f.season) p.set('season', f.season);
  if (f.interests.length) p.set('interests', f.interests.join(','));
  return p;
}

export const OPTIONS = { DIFFICULTIES, SEASONS, INTERESTS };
