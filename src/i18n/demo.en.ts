import type {
  Condition,
  Difficulty,
  Interest,
  PermitState,
  PlaceCategory,
  Season,
  StartPoint,
  Surface,
  Trust,
} from '../demo/fixtures/types';
import type {
  Confidence,
  ExclusionReason,
  Factor,
  Missing,
  MotorcycleType,
  Reason,
  Relaxation,
  RiderExperience,
  Tradeoff,
} from '../demo/recommendations/types';
import { formatNpr } from '../demo/utils/format';

// Text for the college demonstration preview only (CLAUDE_MASTER_PROMPT §5). Imported only from src/demo/, so a
// normal build (no VITE_DEMO_PREVIEW) contains none of it. English only, like the rest of the site for now
// (Q-17: Nepali is the second language; nothing here is machine-translated).

const seasonNames: Record<Season, string> = {
  winter: 'Winter',
  spring: 'Spring',
  monsoon: 'Monsoon',
  autumn: 'Autumn',
};
const interestNames: Record<Interest, string> = {
  nature: 'Nature',
  culture: 'Culture',
  adventure: 'Adventure',
  lakes: 'Lakes',
  mountains: 'Mountains',
  food: 'Food',
};

export const d = {
  preview: {
    band: 'Product preview',
    bandBody:
      'Demonstration data only. Places are real names, but every figure, report, rider, event and service on these pages is illustrative and unverified.',
    navLabel: 'Product preview',
    badge: 'Demonstration data',
    planned: 'Planned',
    previewTag: 'Interactive preview',
    notSaved: 'Preview only: nothing on this page is saved to the server.',
    openPreview: 'Open the product preview',
    homeNotice:
      'This build includes the college demonstration preview. It shows planned features with demonstration data, kept apart from the working account pages.',
  },
  nav: {
    home: 'Overview',
    explore: 'Explore',
    recommend: 'Find my next ride',
    compare: 'Compare',
    services: 'Along my route',
    community: 'Experiences',
    events: 'Events',
    safety: 'Preparation & safety',
    rides: 'My rides',
    status: 'Status & notes',
  },
  seasons: seasonNames,
  interests: interestNames,
  starts: { kathmandu: 'Kathmandu', pokhara: 'Pokhara' } satisfies Record<StartPoint, string>,
  difficulty: {
    easy: 'Easy',
    moderate: 'Moderate',
    demanding: 'Demanding',
  } satisfies Record<Difficulty, string>,
  difficultyUnknown: 'Difficulty not rated',
  surfaces: { paved: 'Paved', mixed: 'Mixed', gravel: 'Gravel' } satisfies Record<Surface, string>,
  permits: {
    none: 'No permit recorded as needed',
    required: 'Permit required',
    unknown: 'Permit requirements unknown: check the official source',
  } satisfies Record<PermitState, string>,
  unknown: 'Unknown',
  notRecorded: 'Not recorded',
  estimate: 'estimate',
  age: {
    today: 'today',
    days: (n: number) => (n === 1 ? '1 day ago' : `${n} days ago`),
    months: (n: number) => (n === 1 ? '1 month ago' : `${n} months ago`),
    years: (n: number) => (n <= 1 ? '1 year ago' : `${n} years ago`),
  },
  freshness: {
    observed: (age: string) => `observed ${age}`,
    fresh: 'Recent',
    ageing: 'Ageing',
    outdated: 'Outdated',
  },
  trust: {
    unverified: 'Unverified rider report',
    corroborated: 'Community corroborated',
    officially_sourced: 'Officially sourced',
    flagged: 'Flagged for review',
  } satisfies Record<Trust, string>,
  conditions: {
    good: 'Good',
    rough: 'Rough',
    muddy: 'Muddy',
    blocked: 'Reported blocked',
  } satisfies Record<Condition, string>,
  photo: {
    none: 'No photograph yet',
    noneBody: 'Photos appear here once a credited, licensed image is approved.',
  },
  map: {
    label: (n: number) => `Schematic position of ${n} destinations`,
    note: 'Schematic only: approximate positions inside Nepal’s bounding box. Not a map, not to scale, not for navigation.',
  },

  home: {
    eyebrow: 'Motorcycle travel knowledge for Nepal',
    title: 'Know the road before you ride it',
    intro:
      'My Ride Nepal brings together destinations, routes, dated rider reports, services and preparation, so riders can plan honestly: what was seen, by whom, and how long ago.',
    findRide: 'Find my next ride',
    explore: 'Explore destinations',
    stepsTitle: 'From idea to ride',
    steps: [
      { title: 'Discover', body: 'Filter destinations by days, budget, season, terrain and interests.' },
      { title: 'Research', body: 'Read routes segment by segment, with every rider report dated.' },
      { title: 'Plan', body: 'Build a day-by-day itinerary with fuel, budget and a checklist.' },
      { title: 'Share', body: 'After the ride, report what you saw so the next rider knows.' },
    ],
    destinationsTitle: 'Destinations in the preview',
    destinationsAll: 'See all destinations',
    datedTitle: 'Every report shows its age',
    datedBody:
      'A road report is an observation on a day, not live information. The site shows when it was seen, who reported it, whether others confirmed it, and when it is too old to rely on.',
    datedExamples: 'How reports are labelled',
    prepareTitle: 'Prepare, then ride',
    prepareBody:
      'Checklists, sourced safety guidance and an offline ride pack. My Ride Nepal is not an emergency service and does not monitor rides.',
    prepareLink: 'Preparation & safety',
    communityTitle: 'Learn from other riders',
    communityBody:
      'Structured trip reports with costs, motorcycle, conditions and lessons, reviewed before publishing.',
    communityLink: 'Read experiences',
  },

  explore: {
    title: 'Explore destinations',
    intro: 'Filter by what matters for your ride. Unknown values are shown as unknown, never guessed.',
    filters: 'Filters',
    search: 'Search by name or district',
    start: 'Starting from',
    maxDays: 'Days available (there and back)',
    maxBudget: 'Budget per rider (NPR)',
    difficulty: 'Difficulty',
    anyDifficulty: 'Any difficulty',
    season: 'Season',
    anySeason: 'Any season',
    interests: 'Interests',
    clear: 'Clear filters',
    showFilters: 'Show filters',
    hideFilters: 'Hide filters',
    view: 'View',
    list: 'List',
    map: 'Schematic map',
    results: (n: number) => (n === 1 ? '1 destination' : `${n} destinations`),
    none: 'No destination matches these filters',
    noneBody: 'Try more days, a higher budget, or fewer interests.',
    days: (n: number) => (n === 1 ? '1 day each way' : `${n} days each way`),
    perRider: 'per rider',
    compare: 'Add to compare',
    comparing: 'In comparison',
  },

  destination: {
    notFound: 'Destination not found',
    notFoundBody: 'It may have been removed, or the address is wrong.',
    back: 'Back to Explore',
    reviewed: 'Page reviewed',
    tabs: { overview: 'Overview', routes: 'Routes', reports: 'Rider reports', prepare: 'Preparation' },
    facts: 'Key facts',
    altitude: 'Altitude',
    province: 'Province',
    district: 'District',
    seasons: 'Best seasons',
    cost: 'Cost per rider',
    travel: (start: string) => `Travel from ${start}`,
    permit: 'Permits',
    nearby: 'Nearby',
    addToTrip: 'Add to my trip',
    added: 'Added to your preview trip',
    noRoutes: 'No route recorded yet',
    noRoutesBody: 'A route appears once staff publish one with its segments.',
    noReports: 'No rider reports yet',
    noReportsBody: 'Reports appear after moderation.',
    prepareIntro: 'Before this trip, check the items below and the official permit source.',
  },

  route: {
    notFound: 'Route not found',
    static: 'Route facts',
    staticNote: 'Attributes of the road itself, reviewed by staff.',
    dated: 'Rider reports',
    datedNote: 'Observations on a day. Newest first; older ones lose weight.',
    distance: 'Distance',
    riding: 'Riding time',
    difficulty: 'Difficulty',
    seasons: 'Seasons',
    segments: 'Segments',
    segment: 'Segment',
    surface: 'Surface',
    climb: 'Climb',
    latest: 'Latest report',
    noReport: 'No report',
    alternatives: 'Alternatives',
    noAlternatives: 'No alternative recorded for this route.',
    diagram: 'Route diagram',
    conflict: 'Reports disagree on this segment. Both are shown; neither is treated as current.',
    by: (author: string, motorcycle: string) => `${author} · ${motorcycle}`,
    servicesLink: 'Services along this route',
    reportLink: 'Report road conditions',
  },

  compare: {
    title: 'Compare destinations',
    intro: 'Pick up to three. Missing values stay visibly missing.',
    pick: 'Destinations to compare',
    limit: 'You can compare up to three at once.',
    empty: 'Choose at least two destinations to compare.',
    attribute: 'Attribute',
    rows: {
      province: 'Province',
      altitude: 'Altitude',
      difficulty: 'Difficulty',
      seasons: 'Seasons',
      cost: 'Cost per rider',
      fromKathmandu: 'Days from Kathmandu',
      fromPokhara: 'Days from Pokhara',
      distance: 'Route distance',
      surface: 'Unpaved segments',
      reports: 'Recent reports',
    },
    unpaved: (n: number) => (n === 0 ? 'None' : n === 1 ? '1 segment' : `${n} segments`),
    remove: (name: string) => `Remove ${name}`,
  },

  recommend: {
    title: 'Find my next ride',
    intro:
      'Tell us what you have; the preview ranks the demonstration destinations and explains every result. Unknown road information is never treated as safe.',
    form: 'Your ride',
    start: 'Starting from',
    days: 'Days available, there and back',
    budget: 'Budget per rider (NPR)',
    experience: 'Riding experience',
    experiences: {
      beginner: 'New to touring',
      intermediate: 'Some touring',
      experienced: 'Experienced on mountain roads',
    } satisfies Record<RiderExperience, string>,
    surface: 'Road surface',
    surfaces: { paved_only: 'Paved roads only', mixed_ok: 'Mixed or gravel is fine' },
    season: 'When',
    motorcycle: 'Motorcycle',
    motorcycles: {
      scooter: 'Scooter',
      standard: 'Standard road motorcycle',
      adventure: 'Adventure or dual-sport',
    } satisfies Record<MotorcycleType, string>,
    motorcycleHint: 'Ability is never inferred from engine size.',
    interests: 'Interests (optional)',
    submit: 'Show recommendations',
    daysError: 'Enter between 1 and 30 days.',
    budgetError: 'Enter a budget between NPR 1,000 and NPR 500,000.',
    resultsTitle: 'Recommendations',
    rules: (v: string) => `Ranked with rule set ${v}`,
    score: 'Match',
    confidence: {
      high: 'High confidence',
      medium: 'Medium confidence',
      low: 'Low confidence',
    } satisfies Record<Confidence, string>,
    why: 'Why',
    tradeoffs: 'Trade-offs',
    missing: 'Missing information',
    missingItems: {
      cost: 'No cost estimate',
      difficulty: 'Difficulty not rated',
      route: 'No route from your start point',
    } satisfies Record<Missing, string>,
    factors: {
      time: 'Time',
      budget: 'Budget',
      interest: 'Interests',
      terrain: 'Terrain',
      confidence: 'Data',
    } satisfies Record<Factor, string>,
    compareThese: 'Compare the top results',
    addToTrip: 'Add to my trip',
    details: 'Open destination',
    none: 'Nothing fits these constraints',
    noneBody:
      'This is an honest answer, not an error. Safety limits (experience, surface, confirmed closures) are never loosened.',
    relaxTitle: 'You could try',
    excludedTitle: 'Not recommended, and why',
    initial: 'Fill in the form to see ranked results with their reasons.',
  },

  services: {
    title: 'Along my route',
    intro:
      'Services near a planned route. Distances are straight-line from the road; real detours need a routing provider, which is not chosen yet (Q-14).',
    route: 'Route',
    distance: 'Within (km of the road)',
    categories: 'Show',
    none: 'No service recorded within this distance',
    noneBody: 'Widen the distance or include more categories.',
    at: (km: string) => `at ${km} along the route`,
    off: (km: string) => `${km} from the road`,
    hours: 'Hours',
    hoursUnknown: 'Hours not recorded',
    category: {
      fuel: 'Fuel',
      mechanic: 'Mechanic',
      tyre_repair: 'Tyre repair',
      food: 'Food',
      lodging: 'Lodging',
      atm: 'ATM',
      health: 'Health post',
      viewpoint: 'Viewpoint',
    } satisfies Record<PlaceCategory, string>,
  },

  community: {
    title: 'Rider experiences',
    intro: 'Journeys written by riders after the trip. Published only after moderation.',
    travelled: 'Travelled',
    days: (n: number) => (n === 1 ? '1 day' : `${n} days`),
    motorcycle: 'Motorcycle',
    expenses: 'Expenses',
    expenseRows: { fuel: 'Fuel', lodging: 'Lodging', food: 'Food', other: 'Other' },
    total: 'Total',
    lessons: 'Lessons',
    read: 'Read the experience',
    notFound: 'Experience not found',
    shareTitle: 'Report road conditions',
    shareIntro:
      'A structured report takes about two minutes. It goes to moderation first and is published with your name and the date you observed it.',
    form: {
      route: 'Route',
      segment: 'Segment',
      observedOn: 'Date you observed it',
      condition: 'Condition',
      summary: 'What you saw',
      summaryHint: 'Facts, not advice. 10 to 500 characters.',
      motorcycle: 'Your motorcycle (optional)',
      submit: 'Submit for review',
      required: 'Choose a value.',
      futureDate: 'The date cannot be in the future.',
      summaryLength: 'Use 10 to 500 characters.',
    },
    submittedTitle: 'Preview: report not sent',
    submittedBody:
      'In the live product this report would now wait for a moderator. Here is the path it would follow.',
    timeline: {
      draft: 'Draft saved on your device',
      submitted: 'Submitted for review',
      review: 'Moderator checks it against other reports',
      published: 'Published with its observation date',
    },
    another: 'Write another',
  },

  events: {
    title: 'Events and group rides',
    intro: 'Rides, workshops and meetups by organisers. No tickets and no payments.',
    when: 'Date',
    start: 'Start',
    organizer: 'Organiser',
    verified: 'Verified organiser',
    notVerified: 'Organiser not verified',
    capacity: (joined: number, capacity: number) => `${joined} of ${capacity} places taken`,
    waitlist: (n: number) => (n === 1 ? '1 on the waitlist' : `${n} on the waitlist`),
    full: 'Full: joining adds you to the waitlist',
    join: { immediate: 'Join', request: 'Ask to join' },
    joinFull: 'Join the waitlist',
    joined: 'Preview: you would now be on the participant list. Nothing was saved.',
    kinds: { group_ride: 'Group ride', workshop: 'Workshop', meetup: 'Meetup' },
    notFound: 'Event not found',
    details: 'Details',
  },

  safety: {
    title: 'Preparation & safety',
    intro:
      'Practical preparation for a ride. Guidance in the live product carries its source and the date an expert last reviewed it.',
    notEmergency: 'My Ride Nepal is not an emergency service and does not monitor rides.',
    numbers:
      'Official emergency numbers will appear here only with a cited official source and a review date (E10). None are shown in this preview.',
    checklist: 'Trip checklist',
    checklistProgress: (done: number, total: number) => `${done} of ${total} done`,
    groups: { documents: 'Documents', motorcycle: 'Motorcycle', gear: 'Gear', health: 'Health and contacts' },
    source: 'Source: demonstration checklist, not expert-reviewed.',
    offlineTitle: 'Offline ride pack (planned)',
    offlineBody:
      'A saved copy of a trip and everything it references, readable without a connection. It shows when it was saved; it is never live (S15, Q-28).',
    offlineContents: 'A pack would contain',
    offlineItems: [
      'The day-by-day itinerary',
      'Route segments with their latest reports and their dates',
      'Services along the route',
      'Your checklist',
    ],
    snapshot: 'Snapshot taken ',
    contingency: 'If plans change',
    contingencyBody:
      'Each trip can keep alternative destinations and routes with the reason they were saved, for a blocked road, weather or lost time.',
  },

  rides: {
    title: 'My rides',
    intro: 'Your trips, private by default.',
    dashboard: 'Your riding',
    next: 'Next trip',
    recommended: 'Recommended for you',
    saved: 'Saved destinations',
    history: 'Completed journeys',
    historyEmpty: 'No completed journeys yet. After a ride you can write it up for other riders.',
    open: 'Open trip planner',
    sample: 'Sample trip',
    planner: 'Trip planner',
    tabs: {
      itinerary: 'Itinerary',
      budget: 'Budget & fuel',
      preparation: 'Preparation',
      alternatives: 'Alternatives',
      group: 'Group',
    },
    day: (n: number) => `Day ${n}`,
    dayCount: (n: number) => (n === 1 ? '1 day' : `${n} days`),
    addDay: 'Add a day',
    stops: 'Stops',
    noStops: 'No stops on this day yet.',
    stopName: 'Stop',
    stopKind: 'Type',
    stopKinds: { ride: 'Riding stop', rest: 'Rest stop', overnight: 'Overnight' },
    addStop: 'Add stop',
    stopError: 'Enter a stop name (2 to 60 characters).',
    moveUp: (name: string) => `Move ${name} up`,
    moveDown: (name: string) => `Move ${name} down`,
    remove: (name: string) => `Remove ${name}`,
    budgetIntro: 'Fuel is calculated from your numbers. Change any of them; the assumptions stay visible.',
    distance: 'Trip distance (km)',
    consumption: 'Consumption (km per litre)',
    fuelPrice: 'Fuel price (NPR per litre)',
    tank: 'Tank size (litres)',
    fuelInvalid: 'Enter positive numbers in every field to see the estimate.',
    fuelLitres: 'Fuel needed',
    fuelCost: 'Fuel cost',
    range: 'Range on a full tank',
    stopsNeeded: 'Refuelling stops (20% reserve)',
    otherCosts: 'Other planned costs',
    lodging: 'Lodging',
    food: 'Food',
    other: 'Other',
    total: 'Estimated total per rider',
    noSplit: 'Splitting costs between riders is not part of the product yet (Q-21).',
    alternativesIntro: 'Saved in case the plan changes. Each keeps the reason it was saved.',
    alternativeReason: 'Reason',
    groupIntro:
      'Group trips (planned, S9): members with roles and preparation tasks. Emergency contacts stay private until the visibility policy is decided (Q-10).',
    roles: { organizer: 'Organiser', member: 'Member' },
    preview: 'Changes stay in this browser tab and disappear when you reload.',
  },

  status: {
    title: 'Project status and presenter notes',
    intro:
      'What is working, what is an interactive preview and what is planned. Statuses come from tests that ran on 7 December 2026.',
    tableCaption: 'Feature status',
    feature: 'Feature',
    state: 'State',
    evidence: 'Evidence',
    states: {
      verified: 'Working, tested',
      implemented: 'Working, partly tested',
      preview: 'Interactive preview',
      planned: 'Planned',
      blocked: 'Blocked',
    },
    rows: [
      {
        feature: 'Rider sign-up, sign-in, sign-out, password reset',
        state: 'verified',
        evidence: 'API and component tests pass (7 Dec 2026)',
      },
      {
        feature: 'Rider account: profile, password, devices, sign-in activity',
        state: 'verified',
        evidence: 'API and component tests pass',
      },
      {
        feature: 'Public rider profile (five public fields only)',
        state: 'verified',
        evidence: 'API privacy tests pass',
      },
      {
        feature: 'Local demo email mode (no SMTP)',
        state: 'verified',
        evidence: '13 API tests and 3 component tests; refused in production',
      },
      {
        feature: 'Staff portal: sign-in with mandatory two-step verification',
        state: 'verified',
        evidence: 'API and component tests pass',
      },
      {
        feature: 'Staff portal: staff, riders, roles and audit log',
        state: 'implemented',
        evidence: 'Component tests pass; browser tests not run this session',
      },
      {
        feature: 'Shared rate limits in PostgreSQL (R1)',
        state: 'implemented',
        evidence: '4 dedicated tests pass; multi-instance not yet exercised',
      },
      {
        feature: 'Recommendation engine (deterministic, explained)',
        state: 'implemented',
        evidence: '11 unit tests; runs on demonstration data in the browser',
      },
      {
        feature: 'Explore, destination and route pages',
        state: 'preview',
        evidence: 'Demonstration data; API in stages S4–S5',
      },
      {
        feature: 'Compare, along-my-route services',
        state: 'preview',
        evidence: 'Demonstration data; API in stage S8',
      },
      {
        feature: 'Trip planner, budget and fuel, checklist',
        state: 'preview',
        evidence: 'In-memory only; API in stage S9',
      },
      {
        feature: 'Road reports and moderation',
        state: 'preview',
        evidence: 'Form validates; nothing is sent (stage S6)',
      },
      {
        feature: 'Events with capacity and waitlist',
        state: 'preview',
        evidence: 'Demonstration data (stage S10)',
      },
      {
        feature: 'Notifications, CMS homepage, privacy export and deletion',
        state: 'planned',
        evidence: 'Stages S7, S12, S13',
      },
      { feature: 'Offline ride pack', state: 'planned', evidence: 'Stage S15; scope waits for Q-28' },
      { feature: 'Email delivery', state: 'blocked', evidence: 'SMTP not working on this machine' },
    ] as {
      feature: string;
      state: 'verified' | 'implemented' | 'preview' | 'planned' | 'blocked';
      evidence: string;
    }[],
    policyTitle: 'Local policy values used by the preview',
    policy:
      'Report freshness: recent up to 30 days, ageing up to 90, outdated after (Q-06 open). Difficulty: easy, moderate, demanding (Q-07 open). Ranking rule set: demo-2026-12-07.',
    notes: [
      {
        step: 'Home',
        to: '/demo',
        say: 'Who it is for and why dated, attributed knowledge matters for riding in Nepal.',
      },
      {
        step: 'Find my next ride',
        to: '/demo/find-a-ride',
        say: 'Enter days, budget, experience and interests; read the reasons, trade-offs and exclusions.',
      },
      {
        step: 'Destination and route',
        to: '/demo/routes/kathmandu-daman',
        say: 'Static route facts versus dated rider reports; the conflicting reports on the last segment.',
      },
      {
        step: 'Compare and plan',
        to: '/demo/rides/sample',
        say: 'Compare alternatives, then adjust a stop and the fuel assumptions in the two-day sample trip.',
      },
      {
        step: 'Along the route and safety',
        to: '/demo/along-my-route',
        say: 'Services by distance from the road; the checklist and the offline pack concept.',
      },
      {
        step: 'Share and moderate',
        to: '/demo/report',
        say: 'File a structured report and show where it would go; then the real staff portal with two-step sign-in.',
      },
      {
        step: 'Status',
        to: '/demo/status',
        say: 'What is working and tested, what is a preview, and what is planned.',
      },
    ],
    notesTitle: 'Presenter walkthrough (5–8 minutes)',
    blockedTitle: 'Known limits during the demonstration',
    blocked: [
      'Email delivery (SMTP) is not working on this machine. The local demo mode lets new riders sign in without confirming their email; the address is never marked confirmed.',
      'No routing, map tile, weather or storage provider is connected; maps are schematic.',
      'All destination, route, report, event and service data in the preview is demonstration data.',
    ],
  },
};

const reasonsText = {
  interest_match: (r: Extract<Reason, { code: 'interest_match' }>) =>
    `Matches your interests: ${r.interests.map((i) => interestNames[i]).join(', ')}`,
  fits_days: (r: Extract<Reason, { code: 'fits_days' }>) =>
    `About ${r.needed} of your ${r.available} days, there and back`,
  within_budget: (r: Extract<Reason, { code: 'within_budget' }>) =>
    `Estimated ${formatNpr(r.costNpr)} per rider, within your budget`,
  suits_experience: () => 'Difficulty suits your experience',
  in_season: () => 'A good season to go',
};

export function reasonText(r: Reason): string {
  switch (r.code) {
    case 'interest_match':
      return reasonsText.interest_match(r);
    case 'fits_days':
      return reasonsText.fits_days(r);
    case 'within_budget':
      return reasonsText.within_budget(r);
    case 'suits_experience':
      return reasonsText.suits_experience();
    case 'in_season':
      return reasonsText.in_season();
  }
}

export const tradeoffText: Record<Tradeoff['code'], string> = {
  uses_most_days: 'Uses all your days: no spare day for weather or delays',
  close_to_budget: 'Close to your budget',
  no_recent_reports: 'No rider report in the last 30 days',
  conflicting_reports: 'Recent reports disagree',
  flagged_report: 'A report on this route is flagged for review',
  scooter_on_gravel: 'Gravel sections are hard on a scooter',
};

export const exclusionText: Record<ExclusionReason, string> = {
  confirmed_closure: 'Route closure confirmed by an official source',
  beyond_experience: 'Rated demanding: beyond the experience you chose',
  difficulty_unknown: 'Difficulty not rated yet, so not suggested to new riders',
  unpaved_surface: 'Has unpaved sections',
  surface_unknown: 'Road surface not recorded',
  travel_time_unknown: 'Travel time from your start point is not recorded',
  out_of_season: 'Not a good season to go',
  too_many_days: 'Needs more days than you have',
  over_budget: 'Estimated above your budget',
};

export function relaxationText(r: Relaxation): string {
  switch (r.code) {
    case 'more_days':
      return `Allow ${r.days} days`;
    case 'higher_budget':
      return `A budget of ${formatNpr(r.budgetNpr)}`;
    case 'other_season':
      return `Going in ${seasonNames[r.season].toLowerCase()}`;
  }
}
