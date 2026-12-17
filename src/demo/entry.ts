import { lazy } from 'react';

// The only module the app imports from src/demo/. A normal build aliases it to entry.off.ts (vite.config.ts), so
// no demo page, fixture or text even enters the module graph, let alone the bundle.
export { demoRoutes } from './routes';
export const DemoEntryNotice = lazy(() => import('./components/DemoEntryNotice'));
