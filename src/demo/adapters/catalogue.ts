import { EVENTS, EXPERIENCES } from '../fixtures/community';
import { DESTINATIONS } from '../fixtures/destinations';
import { PLACES } from '../fixtures/places';
import { REPORTS } from '../fixtures/reports';
import { ROUTES } from '../fixtures/routes';
import type { Destination, PlaceCategory } from '../fixtures/types';

// Typed fixture adapters: the only way demo screens read fixtures. Each mirrors a future API read and only
// returns what a guest could see (published entries), so screens never filter visibility themselves.
// Replaced, screen by screen, by real services under src/features/ as stages S4–S11 ship.

export const listDestinations = (): Destination[] => DESTINATIONS.filter((d) => d.published);
export const getDestination = (slug: string) => listDestinations().find((d) => d.slug === slug);

export const listRoutes = () => ROUTES.filter((r) => getDestination(r.destinationSlug));
export const getRoute = (slug: string) => listRoutes().find((r) => r.slug === slug);
export const routesTo = (destinationSlug: string) =>
  listRoutes().filter((r) => r.destinationSlug === destinationSlug);

/** Newest first: the order a rider reads reports in. */
export const reportsFor = (routeSlug: string) =>
  REPORTS.filter((r) => r.routeSlug === routeSlug).sort((a, b) => b.observedOn.localeCompare(a.observedOn));

export const placesAlong = (routeSlug: string, maxOffRouteKm: number, categories: PlaceCategory[]) =>
  PLACES.filter(
    (p) =>
      p.routeSlug === routeSlug &&
      p.offRouteKm <= maxOffRouteKm &&
      (categories.length === 0 || categories.includes(p.category)),
  ).sort((a, b) => a.atKm - b.atKm);

export const listEvents = () => [...EVENTS].sort((a, b) => a.date.localeCompare(b.date));
export const getEvent = (id: string) => EVENTS.find((e) => e.id === id);

export const listExperiences = () =>
  [...EXPERIENCES].sort((a, b) => b.travelledOn.localeCompare(a.travelledOn));
export const getExperience = (id: string) => EXPERIENCES.find((x) => x.id === id);

/** Sum of known segment lengths; `null` when any segment's length is unknown (never a partial sum). */
export function routeDistanceKm(routeSlug: string): number | null {
  const route = getRoute(routeSlug);
  if (!route) return null;
  let total = 0;
  for (const s of route.segments) {
    if (s.distanceKm === null) return null;
    total += s.distanceKm;
  }
  return total;
}
