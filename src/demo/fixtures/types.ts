// Domain types for the demonstration fixtures. They model the product described in PRODUCT_REQUIREMENTS
// (MRN-04 to MRN-27) without assuming the future API's names: when a stage ships, its generated OpenAPI types
// replace these for that screen, and the fixture adapter for it is deleted.

/** Local fixture scale while Q-07 (route difficulty scale) is open. */
export type Difficulty = 'easy' | 'moderate' | 'demanding';
export type Season = 'winter' | 'spring' | 'monsoon' | 'autumn';
export type Interest = 'nature' | 'culture' | 'adventure' | 'lakes' | 'mountains' | 'food';
export type Surface = 'paved' | 'mixed' | 'gravel';
export type StartPoint = 'kathmandu' | 'pokhara';
export type PermitState = 'none' | 'required' | 'unknown';

/** Travel from a starting point. `null` means nobody has recorded it: shown as unknown, never guessed. */
export interface Access {
  days: number | null;
  distanceKm: number | null;
}

export interface Destination {
  slug: string;
  name: string;
  province: string;
  district: string;
  summary: string;
  altitudeM: number | null;
  interests: Interest[];
  seasons: Season[];
  difficulty: Difficulty | null;
  /** Estimated cost per rider for the whole trip, NPR (fuel, food, lodging). */
  costEstimateNpr: number | null;
  access: Record<StartPoint, Access>;
  /** For the schematic map only: approximate, not navigable. */
  position: { lat: number; lon: number };
  routeSlugs: string[];
  permit: PermitState;
  nearby: string[];
  /** When staff last reviewed this page (ISO date). */
  reviewedOn: string;
  /** Unpublished entries prove the engine and lists never show them. */
  published: boolean;
}

export interface Segment {
  id: string;
  from: string;
  to: string;
  distanceKm: number | null;
  surface: Surface | null;
  climbM: number | null;
}

export interface RideRoute {
  slug: string;
  name: string;
  destinationSlug: string;
  start: StartPoint;
  summary: string;
  difficulty: Difficulty | null;
  seasons: Season[];
  segments: Segment[];
  /** Estimated riding time in hours (an estimate, never a recorded value). */
  ridingHours: number | null;
  alternatives: string[];
  /** A closure confirmed by an official source. None of the fixtures has one: real closures are never invented. */
  confirmedClosure: boolean;
}

export type Trust = 'unverified' | 'corroborated' | 'officially_sourced' | 'flagged';
export type Condition = 'good' | 'rough' | 'muddy' | 'blocked';

export interface RoadReport {
  id: string;
  routeSlug: string;
  segmentId: string;
  observedOn: string;
  author: string;
  trust: Trust;
  condition: Condition;
  summary: string;
  motorcycle: string;
}

export type PlaceCategory =
  'fuel' | 'mechanic' | 'tyre_repair' | 'food' | 'lodging' | 'atm' | 'health' | 'viewpoint';

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  routeSlug: string;
  /** Distance along the route from its start, km. */
  atKm: number;
  /** Straight-line distance from the route, km (a detour needs a routing provider: Q-14). */
  offRouteKm: number;
  hours: string | null;
  observedOn: string;
}

export interface RideEvent {
  id: string;
  title: string;
  kind: 'group_ride' | 'workshop' | 'meetup';
  date: string;
  start: string;
  destinationSlug: string | null;
  capacity: number;
  joined: number;
  waitlist: number;
  joinMode: 'immediate' | 'request';
  organizer: { name: string; verified: boolean };
  summary: string;
}

export interface Experience {
  id: string;
  title: string;
  author: string;
  routeSlug: string;
  destinationSlug: string;
  travelledOn: string;
  days: number;
  motorcycle: string;
  expensesNpr: { fuel: number; lodging: number; food: number; other: number };
  body: string[];
  lessons: string[];
}

export interface ChecklistItem {
  id: string;
  group: 'documents' | 'motorcycle' | 'gear' | 'health';
  label: string;
}
