import { PageMetadata } from '../../features/site/PageMetadata';
import { Artwork, FrontImage } from '../../features/site/FrontImage';
import { ArrowUpRight, ArrowRight, MapPin, CalendarDays, BookOpen, Route, Compass } from 'lucide-react';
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

export function Component() {
  const site = useSite();
  const settings = site.data;
  const front = settings?.front;
  const { labels, copy, hidden = [], links } = front ?? {};
  const shortcuts = [
    [MapPin, travel.places, t.home.places, 'places'],
    [CalendarDays, travel.events, t.home.events, 'events'],
    [BookOpen, content.library, t.home.guides, 'library'],
  ] as const;
  const banner =
    !hidden.includes('banner') && settings?.frontMedia?.find((item) => item.id === front?.images?.banner);
  const cards = shortcuts.filter(([, , , key]) => !hidden.includes(`${key}Card`));
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] wrap-anywhere px-4 py-5 sm:px-6 lg:px-8 lg:py-9">
      <PageMetadata
        path="/"
        description={settings?.description ?? t.home.intro}
        imageId={banner ? banner.id : undefined}
        imageAlt={banner ? banner.alt : undefined}
      />
      <section
        className={
          'ride-hero grid overflow-hidden rounded-[24px] bg-night text-white ' +
          (hidden.includes('banner') ? '' : 'lg:grid-cols-[46%_54%]')
        }
      >
        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:py-16">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[.16em] text-marigold uppercase">
            <Compass size={18} aria-hidden="true" />
            {labels?.eyebrow ?? settings?.name ?? t.home.eyebrow}
          </p>
          <h1 className="mt-5 text-balance font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[.96] font-bold uppercase">
            {settings?.tagline ?? t.home.title}
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-night-text">
            {settings?.description ?? t.home.intro}
          </p>
          <div className="mt-7 flex flex-wrap gap-2 sm:gap-3">
            {!hidden.includes('primary') && (
              <Link
                className="inline-flex min-h-12 items-center gap-3 rounded-md bg-crimson px-3 sm:px-5 font-semibold text-white hover:bg-crimson-deep"
                to={'/' + (links?.primary ?? 'destinations')}
              >
                {labels?.primary ?? destinations.browse}
                <ArrowRight className="hidden sm:block" size={18} aria-hidden="true" />
              </Link>
            )}
            {!hidden.includes('secondary') && (
              <Link
                className="inline-flex min-h-12 items-center gap-2 rounded-sm border border-night-muted px-3 sm:px-5 font-semibold hover:bg-white hover:text-night"
                to={'/' + (links?.secondary ?? 'routes')}
              >
                <Route className="hidden sm:block" size={19} aria-hidden="true" />
                {labels?.secondary ?? roads.title}
              </Link>
            )}
          </div>
        </div>
        {!hidden.includes('banner') && <Artwork />}
      </section>
      {!hidden.includes('shortcuts') && cards.length > 0 && (
        <>
          <h2 className="mt-8 mb-4 font-display text-3xl font-bold uppercase">
            {labels?.explore ?? t.home.explore}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {cards.map(([Icon, title, description, key]) => (
              <Link
                key={key}
                to={'/' + (links?.[key] ?? key)}
                className="group flex items-start gap-4 rounded-md border border-line bg-page p-5 hover:border-crimson"
              >
                <FrontImage
                  slot={key}
                  className="size-16 shrink-0 rounded-md object-cover"
                  fallback={
                    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-crimson-wash text-crimson-deep">
                      <Icon aria-hidden="true" size={23} />
                    </span>
                  }
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xl leading-tight font-bold tracking-tight">
                    {labels?.[key + 'Title'] ?? labels?.[key] ?? title}
                  </span>
                  <span className="mt-1 block text-sm text-muted">{copy?.[key] ?? description}</span>
                </span>
                <ArrowUpRight
                  className="shrink-0 text-muted group-hover:text-crimson"
                  size={18}
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </>
      )}
      {!hidden.includes('blocks') && <PublishedBlocks />}
      {!hidden.includes('contact') &&
        (settings?.contactEmail || settings?.contactPhone || settings?.address) && (
          <section aria-labelledby="contact-heading" className="mt-10">
            <h2 id="contact-heading" className="font-semibold">
              {labels?.contact ?? t.home.contact}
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
      {!hidden.includes('status') && (
        <section
          aria-labelledby="status-heading"
          className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-5 text-sm"
        >
          <h2 id="status-heading" className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
            {labels?.status ?? t.home.statusHeading}
          </h2>
          <ApiStatus />
        </section>
      )}
      {/* Only in demonstration builds (src/demo/entry.ts); null in every normal build. */}
      {DemoEntryNotice && (
        <Suspense fallback={null}>
          <DemoEntryNotice />
        </Suspense>
      )}
    </main>
  );
}
