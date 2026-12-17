import { useReducer, type ReactNode } from 'react';
import { TripContext } from './trip-context';
import { SAMPLE_TRIP, tripReducer } from './trip-state';

/** Holds the preview trip for every /demo page, in memory only (reset on reload). */
export function TripProvider({ children }: { children: ReactNode }) {
  const [trip, dispatch] = useReducer(tripReducer, SAMPLE_TRIP);
  return <TripContext value={{ trip, dispatch }}>{children}</TripContext>;
}
