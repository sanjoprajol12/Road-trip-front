import { d } from '../../../i18n/demo.en';
import type { PlaceCategory } from '../../fixtures/types';

export const CATEGORIES = Object.keys(d.services.category) as PlaceCategory[];
/** Straight-line distance from the road, km. */
export const DISTANCES = [0.5, 1, 3, 5];
