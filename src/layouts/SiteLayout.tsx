import { AccountAppearance } from '../components/AccountAppearance';
import { FrontImage } from '../features/site/FrontImage';
import { roads } from '../i18n/roads';
import { content } from '../i18n/content';
import { destinations } from '../i18n/destinations';
import { travel } from '../i18n/travel';
import { useSite } from '../features/site/hooks/useSite';
import { useQueryClient } from '@tanstack/react-query';
import {
  Menu,
  X,
  MapPinned,
  Route,
  MapPin,
  CalendarDays,
  BookOpen,
  MountainSnow,
  CircleUser,
  Bell,
  ChevronDown,
  LockKeyhole,
  LogIn,
  LogOut,
  UserPlus,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import {
  accountApi,
  refreshSession,
  setSession,
  signedOut,
  useRiderSession,
} from '../features/account/session';
import { UnconfirmedBanner } from '../features/account/UnconfirmedBanner';
import { t } from '../i18n/en';

// Public site shell (DESIGN_SYSTEM §11, S1.4-P1): skip link, a header with the site name and the account
// state, then the page. A guest sees "Sign in" and "Create an account"; a signed-in rider sees their name and
// "Sign out", which ends the session on the server. While the session is unknown the account area stays empty
// (no flash of the wrong state). The API decides everything (SA-6).

const linkClass =
  'inline-flex min-h-11 max-w-full wrap-anywhere items-center gap-2 rounded-md px-3 font-semibold text-ink hover:bg-surface-subtle';

export function SiteLayout() {
  const site = useSite();
  const front = site.data?.front;
  const labels = front?.labels;
  const items = {
    destinations: [destinations.title, MapPinned],
    routes: [roads.title, Route],
    places: [travel.places, MapPin],
    events: [travel.events, CalendarDays],
    library: [content.library, BookOpen],
  } as const;
  const pages = front?.navigation ?? (['destinations', 'routes', 'places', 'events', 'library'] as const);
  const { key } = useLocation();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const menu = openedAt === key;
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    function closeMenu(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenedAt(null);
        trigger.current?.focus();
      }
    }
    document.addEventListener('keydown', closeMenu);
    return () => document.removeEventListener('keydown', closeMenu);
  }, [menu]);
  return (
    <div className="flex min-h-dvh flex-col bg-surface-subtle">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-page focus:px-3 focus:py-2"
      >
        {t.skipToContent}
      </a>
      <header className="border-b border-line bg-page">
        <div className="mx-auto flex max-w-[78rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 min-w-0 items-center gap-2 wrap-anywhere text-xl font-bold tracking-tight"
          >
            <FrontImage
              slot="logo"
              className="size-10 shrink-0 rounded-md object-contain"
              fallback={
                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-night text-marigold">
                  <MountainSnow aria-hidden="true" size={26} />
                </span>
              }
            />
            {site.data?.name ?? t.brand}
          </Link>
          {pages.length > 0 && (
            <button
              ref={trigger}
              type="button"
              className="ml-auto inline-flex min-h-11 max-w-full wrap-anywhere items-center gap-2 rounded-md border border-line bg-page px-3 text-sm font-semibold hover:bg-surface-subtle md:hidden"
              aria-expanded={menu}
              aria-controls="explore-menu"
              onClick={() => setOpenedAt(menu ? null : key)}
            >
              {menu ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              {labels?.menu ?? t.header.menu}
            </button>
          )}
          <AccountArea registrationOpen={site.data?.registrationOpen !== false} />
        </div>
        {pages.length > 0 && (
          <nav
            id="explore-menu"
            aria-label={t.header.explore}
            className={`border-t border-white/10 bg-night text-night-text md:block ${menu ? 'block' : 'hidden'}`}
          >
            <div className="mx-auto grid max-w-[78rem] grid-cols-2 gap-1 px-4 py-1.5 sm:px-6 md:flex md:flex-wrap lg:px-8">
              {pages.map((key) => {
                const [title, Icon] = items[key];
                const url = '/' + key;
                return (
                  <NavLink
                    key={url}
                    onClick={() => setOpenedAt(null)}
                    to={url}
                    className={({ isActive }) =>
                      'inline-flex min-h-12 min-w-0 max-w-full wrap-anywhere items-center gap-2 rounded-md px-3 text-sm font-semibold focus-visible:outline-offset-[-3px] focus-visible:outline-marigold ' +
                      (isActive
                        ? 'bg-white/15 text-marigold'
                        : 'text-night-text hover:bg-white/10 hover:text-marigold')
                    }
                  >
                    <Icon size={17} className="shrink-0" aria-hidden="true" />
                    {labels?.[key] ?? title}
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}
      </header>
      {/* S1.4-P3: for a signed-in rider whose email is not confirmed yet (G2). */}
      <UnconfirmedBanner />
      <Outlet />
      {!front?.hidden?.includes('footer') && (
        <footer className="site-footer whitespace-pre-line">
          {front?.copy?.footer ?? (
            <>
              © {new Date().getFullYear()} {site.data?.name ?? t.brand}
            </>
          )}
        </footer>
      )}
    </div>
  );
}

function AccountArea({ registrationOpen }: { registrationOpen: boolean }) {
  const labels = useSite().data?.front?.labels;
  const session = useRiderSession();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const rider = session.data?.rider;

  const { key } = useLocation();
  const [openedAt, setOpenedAt] = useState<string>();
  const expanded = openedAt === key;
  const accountMenu = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !accountMenu.current?.contains(event.target)) {
        setOpenedAt(undefined);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !accountMenu.current?.contains(document.activeElement)) return;
      setOpenedAt(undefined);
      accountButton.current?.focus();
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [expanded]);

  async function signOut() {
    setBusy(true);
    setOpenedAt(undefined);
    // Signed out locally even if the session had already ended on the server.
    await accountApi.logout(session.data?.csrfToken ?? null).catch(() => undefined);
    setSession(client, signedOut);
    await refreshSession(client).catch(() => undefined);
    setBusy(false);
  }

  if (!session.data) return null;
  return (
    <nav
      aria-label={t.header.label}
      className={
        rider
          ? 'ml-auto min-w-0 max-w-full'
          : 'min-w-0 max-md:w-full max-md:border-t max-md:border-line max-md:pt-1'
      }
    >
      {rider ? (
        <div className="flex items-center justify-end gap-2">
          <Link to="/account/notifications" aria-label={roads.inbox} className={linkClass}>
            <Bell size={19} aria-hidden="true" />
          </Link>
          <div
            ref={accountMenu}
            className="relative min-w-0"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOpenedAt(undefined);
            }}
          >
            <button
              ref={accountButton}
              type="button"
              aria-expanded={expanded}
              aria-controls={expanded ? 'rider-account-links' : undefined}
              aria-label={t.header.signedInAs(rider.displayName)}
              onClick={() => setOpenedAt(expanded ? undefined : key)}
              className="flex min-h-11 max-w-full items-center gap-2 rounded-full border border-line bg-page py-1 pr-3 pl-1 text-sm font-semibold text-ink transition-none! hover:bg-surface-subtle"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-crimson-wash text-crimson-deep"
              >
                <CircleUser size={17} />
              </span>
              <span className="max-w-32 truncate">{rider.displayName}</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={expanded ? 'shrink-0 rotate-180' : 'shrink-0'}
              />
            </button>
            {expanded && (
              <div
                id="rider-account-links"
                className="absolute right-0 z-30 mt-2 flex max-h-[70dvh] flex-col w-72 max-w-[calc(100vw-2rem)] gap-1 overflow-x-hidden overflow-y-auto rounded-md border border-line bg-page p-2 shadow-lg"
              >
                <div className="flex min-w-0 shrink-0 items-center gap-3 rounded-sm bg-surface-subtle px-3 py-3">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-md bg-crimson-wash font-bold text-crimson-deep"
                  >
                    {Array.from(rider.displayName.trim())[0]?.toLocaleUpperCase()}
                  </span>
                  <div className="min-w-0 wrap-anywhere">
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">Signed in as</p>
                    <p className="font-bold"> {rider.displayName}</p>
                  </div>
                </div>
                <AccountAppearance />
                <Link to="/trips" onClick={() => setOpenedAt(undefined)} className={linkClass}>
                  <Route size={18} aria-hidden="true" />
                  {travel.trips}
                </Link>
                <Link to="/account" onClick={() => setOpenedAt(undefined)} className={linkClass}>
                  <CircleUser size={18} aria-hidden="true" />
                  {labels?.account ?? t.header.account}
                </Link>
                <Link to="/account/password" onClick={() => setOpenedAt(undefined)} className={linkClass}>
                  <LockKeyhole size={18} aria-hidden="true" />
                  {t.password.heading}
                </Link>
                <div className="mt-1 border-t border-line pt-1">
                  <button
                    type="button"
                    onClick={signOut}
                    disabled={busy}
                    className={linkClass + ' w-full bg-surface-subtle !text-danger disabled:opacity-60'}
                  >
                    <LogOut size={18} aria-hidden="true" />
                    {busy ? t.header.signingOut : (labels?.signOut ?? t.header.signOut)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <ul className="flex flex-wrap items-center gap-1 max-md:justify-end">
          <li>
            <Link to="/sign-in" className={linkClass}>
              <LogIn aria-hidden="true" size={20} className="shrink-0" strokeWidth={1.75} />
              {labels?.signIn ?? t.header.signIn}
            </Link>
          </li>
          {registrationOpen && (
            <li>
              <Link
                to="/sign-up"
                className="inline-flex min-h-11 max-w-full wrap-anywhere items-center gap-2 rounded-sm border border-crimson bg-crimson px-3 font-semibold text-white hover:bg-crimson-deep"
              >
                <UserPlus aria-hidden="true" size={20} className="shrink-0" strokeWidth={1.75} />
                {labels?.signUp ?? t.header.signUp}
              </Link>
            </li>
          )}
        </ul>
      )}
    </nav>
  );
}
