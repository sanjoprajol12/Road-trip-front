import type { RouteObject } from 'react-router';

// The college demonstration preview (CLAUDE_MASTER_PROMPT §5): its own /demo namespace, lazy pages, and only
// present when the build sets VITE_DEMO_PREVIEW=true (src/demo/entry.ts).
export const demoRoutes: RouteObject[] = [
  {
    path: '/demo',
    lazy: () => import('./components/DemoLayout'),
    children: [
      { index: true, lazy: () => import('./pages/DemoHomePage') },
      { path: 'explore', lazy: () => import('./pages/ExplorePage') },
      { path: 'destinations/:slug', lazy: () => import('./pages/DestinationPage') },
      { path: 'routes/:slug', lazy: () => import('./pages/RoutePage') },
      { path: 'compare', lazy: () => import('./pages/ComparePage') },
      { path: 'find-a-ride', lazy: () => import('./pages/RecommendPage') },
      { path: 'along-my-route', lazy: () => import('./pages/ServicesPage') },
      { path: 'experiences', lazy: () => import('./pages/ExperiencesPage') },
      { path: 'experiences/:id', lazy: () => import('./pages/ExperiencePage') },
      { path: 'report', lazy: () => import('./pages/ReportPage') },
      { path: 'events', lazy: () => import('./pages/EventsPage') },
      { path: 'events/:id', lazy: () => import('./pages/EventPage') },
      { path: 'safety', lazy: () => import('./pages/SafetyPage') },
      { path: 'rides', lazy: () => import('./pages/RidesPage') },
      { path: 'rides/sample', lazy: () => import('./pages/TripPlannerPage') },
      { path: 'status', lazy: () => import('./pages/StatusPage') },
    ],
  },
];
