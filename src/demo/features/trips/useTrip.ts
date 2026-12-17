import { use } from 'react';
import { TripContext } from './trip-context';

export function useTrip() {
  const value = use(TripContext);
  if (!value) throw new Error('useTrip needs TripProvider (DemoLayout)');
  return value;
}
