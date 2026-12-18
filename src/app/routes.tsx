import { createBrowserRouter } from 'react-router';
import { demoRoutes } from '../demo/entry';
import { MaintenanceGate } from '../layouts/MaintenanceGate';

// Pages are lazy-loaded per route (code splitting). Each page module exports `Component`. Every page sits in the
// site layout (header with the account state, S1.4-P1).
export const router = createBrowserRouter([
  {
    element: <MaintenanceGate />,
    children: [
      { path: '/', lazy: () => import('../pages/home/HomePage') },
      { path: '/destinations', lazy: () => import('../pages/destinations/DirectoryPage') },
      { path: '/destinations/:slug', lazy: () => import('../pages/destinations/DestinationPage') },
      { path: '/routes', lazy: () => import('../pages/roads/RoutesPage') },
      { path: '/routes/:slug', lazy: () => import('../pages/roads/RoadPage') },
      { path: '/trips', lazy: () => import('../pages/trips/TripsPage') },
      { path: '/places', lazy: () => import('../pages/places/PlacesPage') },
      { path: '/events', lazy: () => import('../pages/events/EventsPage') },
      { path: '/library', lazy: () => import('../pages/content/LibraryPage') },
      { path: '/sign-up', lazy: () => import('../pages/sign-up/SignUpPage') },
      { path: '/sign-in', lazy: () => import('../pages/sign-in/SignInPage') },
      { path: '/verify-email', lazy: () => import('../pages/verify-email/VerifyEmailPage') },
      { path: '/forgot-password', lazy: () => import('../pages/forgot-password/ForgotPasswordPage') },
      { path: '/reset-password', lazy: () => import('../pages/reset-password/ResetPasswordPage') },
      { path: '/account/:section?', lazy: () => import('../pages/account/AccountPage') },
      { path: '/riders/:username', lazy: () => import('../pages/public-rider/PublicRiderPage') },
      // College demonstration preview: empty unless the build sets VITE_DEMO_PREVIEW=true (src/demo/entry.ts).
      ...demoRoutes,
      { path: '*', lazy: () => import('../pages/not-found/NotFoundPage') },
    ],
  },
]);
