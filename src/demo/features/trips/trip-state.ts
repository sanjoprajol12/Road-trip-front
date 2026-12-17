// The preview trip (MRN-18/19/20): an isolated, in-memory store. Nothing is sent to the server, and a reload
// starts again from the sample. Replaced by the real My Rides API in stage S9.

export type StopKind = 'ride' | 'rest' | 'overnight';
export interface Stop {
  id: string;
  name: string;
  kind: StopKind;
}
export interface TripDay {
  id: string;
  stops: Stop[];
}
export interface TripBudget {
  distanceKm: number;
  kmPerLitre: number;
  pricePerLitreNpr: number;
  tankLitres: number;
  lodgingNpr: number;
  foodNpr: number;
  otherNpr: number;
}
export interface TripState {
  title: string;
  destinations: string[];
  days: TripDay[];
  checked: string[];
  budget: TripBudget;
  alternatives: { slug: string; reason: string }[];
  compare: string[];
  nextId: number;
}

export const COMPARE_LIMIT = 3;

export type TripAction =
  | { type: 'addDestination'; slug: string }
  | { type: 'addDay' }
  | { type: 'addStop'; dayId: string; name: string; kind: StopKind }
  | { type: 'removeStop'; dayId: string; stopId: string }
  | { type: 'moveStop'; dayId: string; stopId: string; by: -1 | 1 }
  | { type: 'toggleCheck'; id: string }
  | { type: 'setBudget'; field: keyof TripBudget; value: number }
  | { type: 'toggleCompare'; slug: string };

export const SAMPLE_TRIP: TripState = {
  title: 'Two days to Bandipur (sample)',
  destinations: ['bandipur'],
  days: [
    {
      id: 'day-1',
      stops: [
        { id: 's-1', name: 'Kathmandu', kind: 'ride' },
        { id: 's-2', name: 'Mugling', kind: 'rest' },
        { id: 's-3', name: 'Bandipur', kind: 'overnight' },
      ],
    },
    {
      id: 'day-2',
      stops: [
        { id: 's-4', name: 'Bandipur', kind: 'ride' },
        { id: 's-5', name: 'Kathmandu', kind: 'ride' },
      ],
    },
  ],
  checked: ['c-1'],
  budget: {
    distanceKm: 290,
    kmPerLitre: 40,
    pricePerLitreNpr: 170,
    tankLitres: 12,
    lodgingNpr: 3000,
    foodNpr: 2000,
    otherNpr: 500,
  },
  alternatives: [{ slug: 'daman', reason: 'A shorter ride if the highway is very slow' }],
  compare: [],
  nextId: 100,
};

const updateDay = (s: TripState, dayId: string, f: (stops: Stop[]) => Stop[]): TripState => ({
  ...s,
  days: s.days.map((day) => (day.id === dayId ? { ...day, stops: f(day.stops) } : day)),
});

export function tripReducer(s: TripState, a: TripAction): TripState {
  switch (a.type) {
    case 'addDestination':
      return s.destinations.includes(a.slug) ? s : { ...s, destinations: [...s.destinations, a.slug] };
    case 'addDay':
      return { ...s, days: [...s.days, { id: `day-${s.nextId}`, stops: [] }], nextId: s.nextId + 1 };
    case 'addStop':
      return {
        ...updateDay(s, a.dayId, (stops) => [...stops, { id: `s-${s.nextId}`, name: a.name, kind: a.kind }]),
        nextId: s.nextId + 1,
      };
    case 'removeStop':
      return updateDay(s, a.dayId, (stops) => stops.filter((x) => x.id !== a.stopId));
    case 'moveStop':
      return updateDay(s, a.dayId, (stops) => {
        const i = stops.findIndex((x) => x.id === a.stopId);
        const j = i + a.by;
        if (i < 0 || j < 0 || j >= stops.length) return stops;
        const next = [...stops];
        [next[i], next[j]] = [next[j]!, next[i]!];
        return next;
      });
    case 'toggleCheck':
      return {
        ...s,
        checked: s.checked.includes(a.id) ? s.checked.filter((x) => x !== a.id) : [...s.checked, a.id],
      };
    case 'setBudget':
      return { ...s, budget: { ...s.budget, [a.field]: a.value } };
    case 'toggleCompare':
      if (s.compare.includes(a.slug)) return { ...s, compare: s.compare.filter((x) => x !== a.slug) };
      return s.compare.length >= COMPARE_LIMIT ? s : { ...s, compare: [...s.compare, a.slug] };
  }
}
