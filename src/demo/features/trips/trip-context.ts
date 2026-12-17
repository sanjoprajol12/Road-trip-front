import { createContext, type Dispatch } from 'react';
import type { TripAction, TripState } from './trip-state';

export const TripContext = createContext<{ trip: TripState; dispatch: Dispatch<TripAction> } | null>(null);
