import type { Difficulty } from '../fixtures/types';
import type { RiderExperience, RuleSet } from './types';

// Versioned ranking rules (MRN-16). In the product, staff manage these in the admin app and every result
// records the version it was ranked with. No paid or hidden placement exists.
export const DEFAULT_RULES: RuleSet = {
  version: 'demo-2026-12-07',
  weights: { time: 2, budget: 2, interest: 3, terrain: 3, confidence: 2 },
  missingValue: 0.3,
};

/** How well a route's difficulty suits the rider (1 = ideal). Beginners never reach `demanding` (excluded). */
export const TERRAIN_FIT: Record<RiderExperience, Record<Difficulty, number>> = {
  beginner: { easy: 1, moderate: 0.6, demanding: 0 },
  intermediate: { easy: 0.8, moderate: 1, demanding: 0.6 },
  experienced: { easy: 0.6, moderate: 0.9, demanding: 1 },
};
