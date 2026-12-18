import { useSite } from './hooks/useSite';
import { t } from '../../i18n/en';

type Props = {
  title?: string;
  description?: string | null;
  path?: string;
  imageId?: string | null;
  imageAlt?: string | null;
};

export function PageMetadata({ title, description, path, imageId, imageAlt }: Props) {
  const site = useSite().data;
  const brand = site?.name ?? t.brand;
  const pageTitle = title ? `${title} · ${brand}` : brand;
  const summary = description?.trim().replace(/\s+/g, ' ').slice(0, 200);
  const canonical = path && !site?.preview ? new URL(path, window.location.origin).href : undefined;
  const image = imageId
    ? new URL('/api/v1/media/' + imageId + '/image', window.location.origin).href
    : undefined;

  return (
    <>
      <title>{pageTitle}</title>
      {canonical ? (
        <>
          <link rel="canonical" href={canonical} />
          <meta property="og:url" content={canonical} />
          <meta property="og:title" content={pageTitle} />
          <meta property="og:type" content="website" />
          {summary && <meta property="og:description" content={summary} />}
          {image && <meta property="og:image" content={image} />}
          {image && imageAlt && <meta property="og:image:alt" content={imageAlt} />}
        </>
      ) : (
        <meta name="robots" content="noindex" />
      )}
      {canonical && summary && <meta name="description" content={summary} />}
    </>
  );
}
