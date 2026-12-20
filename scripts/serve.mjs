import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { metadataFor } from './live-metadata.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const index = await readFile(join(root, 'index.html'), 'utf8');
function origin(name) {
  const url = new URL(process.env[name] ?? '');
  if (!['http:', 'https:'].includes(url.protocol) || url.href !== url.origin + '/')
    throw new Error(name + ' must be an HTTP origin');
  return url.origin;
}
const publicOrigin = origin('PUBLIC_ORIGIN');
const apiOrigin = origin('API_ORIGIN');
const files = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
};

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let path;
  try {
    path = new URL(request.url, publicOrigin).pathname;
  } catch {
    response.writeHead(400).end();
    return;
  }

  if (path === '/ride-pack') {
    response.writeHead(308, { Location: '/ride-pack/' }).end();
    return;
  }
  const offline = path === '/ride-pack/';
  if (path.startsWith('/api/') || path === '/api') {
    // The same-origin reverse proxy owns API requests and cookies.
    response.writeHead(404).end();
    return;
  }
  if (offline || /^(?:\/(?:assets|ride-pack)\/[a-zA-Z0-9._-]+|\/himalaya\.svg)$/.test(path)) {
    const file = join(root, offline ? 'ride-pack/index.html' : path);
    const type = files[extname(file)];
    const info = type && (await stat(file).catch(() => null));
    if (!info || !info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'Content-Type': type,
      'Content-Length': info.size,
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (request.method === 'HEAD') response.end();
    else
      createReadStream(file)
        .on('error', () => response.destroy())
        .pipe(response);
    return;
  }

  const metadata = await metadataFor(path, { apiOrigin, publicOrigin });
  response.writeHead(metadata.status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(metadata.noindex && { 'X-Robots-Tag': 'noindex' }),
    ...(metadata.status === 503 && { 'Retry-After': '60' }),
  });
  response.end(
    request.method === 'HEAD' ? undefined : index.replace('</head>', () => metadata.html + '\n  </head>'),
  );
});

server.listen(Number(process.env.PORT ?? 4273), process.env.HOST ?? '127.0.0.1');
