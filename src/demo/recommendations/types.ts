import type { Destination, Interest, RideRoute, RoadReport, Season, StartPoint } from '../fixtures/types';

// Recommendation engine contract (PRODUCT_REQUIREMENTS §3, MRN-16). Reasons, trade-offs and exclusions are
// codes; the interface turns them into words from the text catalogue.

export type RiderExperience = 'beginner' | 'intermediate' | 'experienced';
export type SurfacePreference = 'paved_only' | 'mixed_ok';
export type MotorcycleType = 'scooter' | 'standard' | 'adventure';

export interface Preferences {
  start: StartPoint;
  /** Days available for the whole trip, there and back. */
  days: number;
  budgetNpr: number;
  experience: RiderExperience;
  interests: Interest[];
  surface: SurfacePreference;
  season: Season;
  motorcycle: MotorcycleType;
}

export type Factor = 'time' | 'budget' | 'interest' | 'terrain' | 'confidence';

export interface RuleSet {
  version: string;
  weights: Record<Factor, number>;
  /** The factor value used when the data behind it is missing: a penalty, never an invented number. */
  missingValue: number;
}

export type Reason =
  | { code: 'interest_match'; interests: Interest[] }
  | { code: 'fits_days'; needed: number; available: number }
  | { code: 'within_budget'; costNpr: number }
  | { code: 'suits_experience' }
  | { code: 'in_season' };

export type Tradeoff =
  | { code: 'uses_most_days' }
  | { code: 'close_to_budget' }
  | { code: 'no_recent_reports' }
  | { code: 'conflicting_reports' }
  | { code: 'flagged_report' }
  | { code: 'scooter_on_gravel' };

export type Missing = 'cost' | 'difficulty' | 'route';

/** Safety exclusions are never relaxed; the others can be, and the engine says how. */
export type ExclusionReason =
  | 'confirmed_closure'
  | 'beyond_experience'
  | 'difficulty_unknown'
  | 'unpaved_surface'
  | 'surface_unknown'
  | 'travel_time_unknown'
  | 'out_of_season'
  | 'too_many_days'
  | 'over_budget';

export type Confidence = 'high' | 'medium' | 'low';

export interface Recommendation {
  destination: Destination;
  route: RideRoute | null;
  /** 0–100. */
  score: number;
  factors: Record<Factor, number>;
  reasons: Reason[];
  tradeoffs: Tradeoff[];
  missing: Missing[];
  confidence: Confidence;
}

export interface Exclusion {
  destination: Destination;
  reason: ExclusionReason;
}

export type Relaxation =
  | { code: 'more_days'; days: number }
  | { code: 'higher_budget'; budgetNpr: number }
  | { code: 'other_season'; season: Season };

export interface RecommendationResult {
  rulesVersion: string;
  recommendations: Recommendation[];
  excluded: Exclusion[];
  /** Only when nothing fits, and only for non-safety constraints. */
  relaxations: Relaxation[];
}

export interface Catalogue {
  destinations: Destination[];
  routes: RideRoute[];
  reports: RoadReport[];
}
