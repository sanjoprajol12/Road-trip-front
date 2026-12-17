import { describe, expect, it } from 'vitest';
import { COMPARE_LIMIT, SAMPLE_TRIP, tripReducer } from './trip-state';

describe('preview trip store', () => {
  it('adds, reorders and removes stops, keeping ids unique', () => {
    let s = tripReducer(SAMPLE_TRIP, { type: 'addStop', dayId: 'day-1', name: 'Dumre', kind: 'rest' });
    s = tripReducer(s, { type: 'addStop', dayId: 'day-1', name: 'Viewpoint', kind: 'rest' });
    const ids = s.days[0]!.stops.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    const dumre = s.days[0]!.stops.find((x) => x.name === 'Dumre')!;
    s = tripReducer(s, { type: 'moveStop', dayId: 'day-1', stopId: dumre.id, by: -1 });
    expect(s.days[0]!.stops.map((x) => x.name)).toEqual([
      'Kathmandu',
      'Mugling',
      'Dumre',
      'Bandipur',
      'Viewpoint',
    ]);
    s = tripReducer(s, { type: 'removeStop', dayId: 'day-1', stopId: dumre.id });
    expect(s.days[0]!.stops.map((x) => x.name)).toEqual(['Kathmandu', 'Mugling', 'Bandipur', 'Viewpoint']);
  });

  it('ignores moves past either end', () => {
    const first = SAMPLE_TRIP.days[0]!.stops[0]!;
    expect(tripReducer(SAMPLE_TRIP, { type: 'moveStop', dayId: 'day-1', stopId: first.id, by: -1 })).toEqual(
      SAMPLE_TRIP,
    );
  });

  it('compares at most three destinations and toggles them off again', () => {
    let s = SAMPLE_TRIP;
    for (const slug of ['a', 'b', 'c', 'd']) s = tripReducer(s, { type: 'toggleCompare', slug });
    expect(s.compare).toEqual(['a', 'b', 'c']);
    expect(s.compare).toHaveLength(COMPARE_LIMIT);
    s = tripReducer(s, { type: 'toggleCompare', slug: 'b' });
    expect(s.compare).toEqual(['a', 'c']);
  });

  it('adds a destination once and a new empty day', () => {
    let s = tripReducer(SAMPLE_TRIP, { type: 'addDestination', slug: 'bandipur' });
    expect(s.destinations).toEqual(['bandipur']);
    s = tripReducer(s, { type: 'addDay' });
    expect(s.days).toHaveLength(3);
    expect(s.days[2]!.stops).toEqual([]);
  });
});
