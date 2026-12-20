const directories = {
  '/destinations': ['destinations', 'Destinations'],
  '/routes': ['routes', 'Routes'],
  '/places': ['places', 'Places'],
  '/events': ['events', 'Events'],
  '/library': ['library', 'Guides and resources'],
};
const privatePage =
  /^\/(?:account(?:\/[^/]+)?|sign-up|sign-in|verify-email|forgot-password|reset-password|trips|riders\/[^/]+)$/;
const defaultTitle = 'My Ride Nepal';

function escape(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );
}

function head({ title, description, canonical, image, imageAlt }) {
  const safeTitle = escape(title);
  const summary = description?.trim().replace(/\s+/g, ' ').slice(0, 200);
  const tags = [`<title data-server-metadata>${safeTitle}</title>`];
  const meta = (attribute, name, value) => {
    tags.push(`<meta data-server-metadata ${attribute}="${name}" content="${escape(value)}">`);
  };
  if (!canonical) {
    meta('name', 'robots', 'noindex');
    return tags.join('\n    ');
  }
  tags.push(`<link data-server-metadata rel="canonical" href="${escape(canonical)}">`);
  meta('property', 'og:type', 'website');
  meta('property', 'og:title', title);
  meta('property', 'og:url', canonical);
  if (summary) {
    meta('name', 'description', summary);
    meta('property', 'og:description', summary);
  }
  if (image) {
    meta('property', 'og:image', image);
    if (imageAlt) meta('property', 'og:image:alt', imageAlt);
  }
  return tags.join('\n    ');
}

export async function metadataFor(pathname, { apiOrigin, publicOrigin }) {
  const path = pathname === '/index.html' ? '/' : pathname.replace(/\/+$/, '') || '/';
  const details = /^\/(destinations|routes)\/([a-z0-9][a-z0-9-]*)$/.exec(path);
  const directory = Object.hasOwn(directories, path) ? directories[path] : undefined;
  const unindexed = (status, title = defaultTitle) => ({ status, noindex: true, html: head({ title }) });

  async function get(relative) {
    const response = await fetch(new URL('/api/v1' + relative, apiOrigin), {
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Metadata API returned ' + response.status);
    return (await response.json()).data;
  }

  if (!(path === '/' || directory || details)) return unindexed(privatePage.test(path) ? 200 : 404);
  try {
    const site = await get('/site');
    if (!site || site.maintenance || site.preview) return unindexed(503, site?.name);
    const brand = site.name || defaultTitle;
    const { front, frontMedia } = site;
    const entry = details ? await get(path) : null;
    if (details && !entry) return unindexed(404, brand);

    const section = directory ? (front?.labels?.[directory[0]] ?? directory[1]) : undefined;
    const description =
      entry?.description ?? (directory ? front?.copy?.[path.slice(1) + 'Intro'] : site.description);
    const image =
      details?.[1] === 'destinations' && entry?.imageId
        ? { id: entry.imageId, alt: entry.alt }
        : path === '/' && !front?.hidden?.includes('banner')
          ? frontMedia?.find((item) => item.id === front?.images?.banner)
          : undefined;
    const title = entry?.name ?? section;
    return {
      status: 200,
      noindex: false,
      html: head({
        title: title ? title + ' · ' + brand : brand,
        description,
        canonical: new URL(path, publicOrigin).href,
        image:
          image && new URL('/api/v1/media/' + encodeURIComponent(image.id) + '/image', publicOrigin).href,
        imageAlt: image?.alt,
      }),
    };
  } catch {
    return unindexed(503);
  }
}
