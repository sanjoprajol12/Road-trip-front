import { FlaskConical } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { d } from '../../i18n/demo.en';
import { TripProvider } from '../features/trips/TripProvider';

// Shell for every /demo page: a band that says, on every page, that this is a preview with demonstration
// data, and the preview's own navigation. Wraps the in-memory preview trip.
const items = [
  { to: '/demo', label: d.nav.home, end: true },
  { to: '/demo/explore', label: d.nav.explore },
  { to: '/demo/find-a-ride', label: d.nav.recommend },
  { to: '/demo/compare', label: d.nav.compare },
  { to: '/demo/along-my-route', label: d.nav.services },
  { to: '/demo/experiences', label: d.nav.community },
  { to: '/demo/events', label: d.nav.events },
  { to: '/demo/safety', label: d.nav.safety },
  { to: '/demo/rides', label: d.nav.rides },
  { to: '/demo/status', label: d.nav.status },
];

export function Component() {
  return (
    <TripProvider>
      <div className="bg-night text-night-text">
        <div className="mx-auto flex max-w-[78rem] flex-col gap-1 px-4 py-3 sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-marigold uppercase">
            <FlaskConical aria-hidden="true" size={16} strokeWidth={1.75} />
            {d.preview.band}
          </p>
          <p className="text-sm text-night-muted">{d.preview.bandBody}</p>
        </div>
      </div>
      <nav aria-label={d.preview.navLabel} className="border-b border-line bg-surface-subtle">
        <ul className="mx-auto flex max-w-[78rem] gap-x-1 overflow-x-auto px-2 whitespace-nowrap sm:px-4 lg:flex-wrap lg:px-6">
          {items.map((item) => (
            <li key={item.to} className="shrink-0">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center border-b-2 px-2 text-sm font-semibold ${isActive ? 'border-crimson text-ink' : 'border-transparent text-muted hover:text-ink'}`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </TripProvider>
  );
}
