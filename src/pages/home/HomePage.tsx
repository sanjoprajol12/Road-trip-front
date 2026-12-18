import { content } from '../../i18n/content';
import { PublishedBlocks } from './PublishedBlocks';
import { travel } from '../../i18n/travel';
import { roads } from '../../i18n/roads';
import { Link } from 'react-router';
import { destinations } from '../../i18n/destinations';
import { useSite } from '../../features/site/hooks/useSite';
import { Suspense } from 'react';
import { DemoEntryNotice } from '../../demo/entry';
import { ApiStatus } from '../../features/system/ApiStatus';
import { t } from '../../i18n/en';

// Foundation page (Phase 3). Replaced by the CMS-driven homepage in stage S12. Text from the catalogue (Q-17).
export function Component() {
  const site = useSite();
  const settings = site.data;
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] wrap-anywhere px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
        {settings?.name ?? t.home.eyebrow}
      </p>
      <h1 className="mt-2 font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] font-bold uppercase">
        {settings?.tagline ?? t.home.title}
      </h1>
      <p className="mt-6 max-w-[68ch] font-serif text-lg leading-relaxed">
        {settings?.description ?? t.home.intro}
      </p>
      <Link
        className="mt-6 inline-flex min-h-11 items-center rounded-sm bg-crimson px-5 font-semibold text-white"
        to="/destinations"
      >
        {destinations.browse}
      </Link>
      <Link
        className="ml-4 inline-flex min-h-11 items-center px-4 font-semibold text-crimson-deep underline"
        to="/routes"
      >
        {roads.title}
      </Link>
      <Link
        className="inline-flex min-h-11 items-center px-4 font-semibold text-crimson-deep underline"
        to="/places"
      >
        {travel.places}
      </Link>
      <Link
        className="inline-flex min-h-11 items-center px-4 font-semibold text-crimson-deep underline"
        to="/events"
      >
        {travel.events}
      </Link>
      <Link
        className="inline-flex min-h-11 items-center px-4 font-semibold text-crimson-deep underline"
        to="/library"
      >
        {content.library}
      </Link>
      <PublishedBlocks />
      {(settings?.contactEmail || settings?.contactPhone || settings?.address) && (
        <section aria-labelledby="contact-heading" className="mt-10">
          <h2 id="contact-heading" className="font-semibold">
            {t.home.contact}
          </h2>
          <address className="mt-2 space-y-1 not-italic">
            {settings.contactEmail && (
              <p>
                <a className="text-crimson-deep underline" href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
              </p>
            )}
            {settings.contactPhone && <p>{settings.contactPhone}</p>}
            {settings.address && <p className="whitespace-pre-line">{settings.address}</p>}
          </address>
        </section>
      )}
      <section aria-labelledby="status-heading" className="mt-12">
        <h2 id="status-heading" className="mb-3 text-xs font-semibold tracking-[0.06em] text-muted uppercase">
          {t.home.statusHeading}
        </h2>
        <ApiStatus />
      </section>
      {/* Only in demonstration builds (src/demo/entry.ts); null in every normal build. */}
      {DemoEntryNotice && (
        <Suspense fallback={null}>
          <DemoEntryNotice />
        </Suspense>
      )}
    </main>
  );
}
