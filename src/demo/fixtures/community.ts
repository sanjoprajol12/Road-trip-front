import { daysAgo, daysAhead } from './dates';
import type { ChecklistItem, Experience, RideEvent } from './types';

// DEMONSTRATION DATA: fictional events, organisers, riders and journeys. Nothing here happened or is planned.
export const EVENTS: RideEvent[] = [
  {
    id: 'e-1',
    title: 'Sample weekend ride to Bandipur',
    kind: 'group_ride',
    date: daysAhead(18),
    start: 'Kathmandu (meeting point shared with participants)',
    destinationSlug: 'bandipur',
    capacity: 20,
    joined: 17,
    waitlist: 0,
    joinMode: 'immediate',
    organizer: { name: 'Sample riders club', verified: true },
    summary: 'An easy-paced highway ride with regrouping stops every hour.',
  },
  {
    id: 'e-2',
    title: 'Sample roadside repair workshop',
    kind: 'workshop',
    date: daysAhead(9),
    start: 'Pokhara',
    destinationSlug: null,
    capacity: 12,
    joined: 12,
    waitlist: 3,
    joinMode: 'request',
    organizer: { name: 'Sample mechanics collective', verified: true },
    summary: 'Puncture repair, chain care and basic checks before a long ride.',
  },
  {
    id: 'e-3',
    title: 'Sample riders meetup',
    kind: 'meetup',
    date: daysAhead(30),
    start: 'Kathmandu',
    destinationSlug: null,
    capacity: 40,
    joined: 8,
    waitlist: 0,
    joinMode: 'immediate',
    organizer: { name: 'Sample community group', verified: false },
    summary: 'An informal evening to plan autumn rides. The organiser is not verified yet.',
  },
];

export const EXPERIENCES: Experience[] = [
  {
    id: 'x-1',
    title: 'Two easy days to Bandipur and back',
    author: 'Sample rider A',
    routeSlug: 'kathmandu-bandipur',
    destinationSlug: 'bandipur',
    travelledOn: daysAgo(21),
    days: 2,
    motorcycle: '150 cc commuter, one rider, soft luggage',
    expensesNpr: { fuel: 2400, lodging: 3000, food: 2200, other: 500 },
    body: [
      'We left early to stay ahead of the heavy vehicles on the valley road and stopped for tea at the halfway point.',
      'The climb from the highway is short and paved. We walked the bazaar in the evening and rode back the next afternoon.',
    ],
    lessons: [
      'Start before 7 to avoid the worst traffic.',
      'Carry cash: card payment was not always possible.',
    ],
  },
  {
    id: 'x-2',
    title: 'Muktinath in four days, with a forced rest day',
    author: 'Sample rider F',
    routeSlug: 'pokhara-muktinath',
    destinationSlug: 'muktinath',
    travelledOn: daysAgo(60),
    days: 4,
    motorcycle: '410 cc adventure, two riders',
    expensesNpr: { fuel: 6500, lodging: 9000, food: 7000, other: 2500 },
    body: [
      'The paved part went quickly; after the tarmac ended our pace dropped by half.',
      'We waited a day in a lodge when the road ahead was reported blocked, and took the alternative plan of a short day ride instead.',
    ],
    lessons: ['Plan a spare day.', 'Wind picks up after midday in the upper valley.'],
  },
];

export const CHECKLIST: ChecklistItem[] = [
  { id: 'c-1', group: 'documents', label: 'Driving licence and vehicle registration (bluebook)' },
  { id: 'c-2', group: 'documents', label: 'Permits for the area, if any apply (check the official source)' },
  { id: 'c-3', group: 'motorcycle', label: 'Tyres, chain and brakes checked' },
  { id: 'c-4', group: 'motorcycle', label: 'Puncture kit and basic tools' },
  { id: 'c-5', group: 'gear', label: 'Helmet, gloves, rain layer, warm layer for altitude' },
  { id: 'c-6', group: 'health', label: 'Personal first-aid kit and any medication' },
  { id: 'c-7', group: 'health', label: 'Someone at home knows your plan and check-in times' },
];
