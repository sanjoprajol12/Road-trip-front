import { useLocation } from 'react-router';
import { PageMetadata } from '../features/site/PageMetadata';
import { useSite } from '../features/site/hooks/useSite';
import { t } from '../i18n/en';
import { SiteLayout } from './SiteLayout';

export function MaintenanceGate() {
  const { pathname } = useLocation();
  const publicContent = /^\/(?:destinations(?:\/[^/]+)?|routes(?:\/[^/]+)?|places|events|library)?\/?$/i.test(
    pathname,
  );
  const site = useSite(true, 60_000);
  if (site.isPending)
    return (
      <p role="status" className="p-8">
        <title>{t.brand}</title>
        {t.loading}
      </p>
    );
  if (site.data?.maintenance && !site.data.preview)
    return (
      <main id="main" className="mx-auto max-w-xl px-6 py-24 wrap-anywhere">
        <PageMetadata title={t.maintenance.title} />
        <p className="font-semibold text-crimson-deep">{site.data.name}</p>
        <h1 className="mt-4 font-display text-4xl font-bold">{t.maintenance.title}</h1>
        <p className="mt-4">{t.maintenance.body}</p>
        <button
          type="button"
          className="mt-6 min-h-11 rounded-sm border px-4 font-semibold"
          disabled={site.isFetching}
          onClick={() => void site.refetch()}
        >
          {site.isFetching ? t.loading : t.tryAgain}
        </button>
      </main>
    );
  return (
    <>
      {site.data?.preview && (
        <p role="status" className="bg-ink p-3 text-center font-semibold text-white">
          {t.maintenance.preview}
        </p>
      )}
      {!publicContent && <PageMetadata />}
      <SiteLayout />
    </>
  );
}
