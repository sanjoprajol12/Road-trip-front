import { createBrowserRouter } from 'react-router';

// Pages are lazy-loaded per route (code splitting). Each page module exports `Component`.
export const router = createBrowserRouter([
  { path: '/', lazy: () => import('../pages/home/HomePage') },
  { path: '*', lazy: () => import('../pages/not-found/NotFoundPage') },
]);
