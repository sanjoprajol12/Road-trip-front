# My Ride Nepal: public website

React 19 + Vite 8 + TypeScript (5.9) + React Router + TanStack Query + Tailwind CSS 4. Independent app: its own dependencies, config, tests and build. It has **no secrets** and talks to the API only through `/api` on its own origin.

## Setup

This is a separate project. It talks to the backend only over HTTP (`/api`), never through its files.

```bash
npm ci
cp .env.example .env   # API_TARGET: where the dev/preview proxy forwards /api (never bundled)
```

## Commands

| Command                                       | What it does                                                                                                                                                                                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                 | http://localhost:5273, proxies `/api` to the API (default http://localhost:4000)                                                                                                                                                                      |
| `npm run check`                               | everything CI runs: lint, typecheck, format, tests, build, production audit                                                                                                                                                                           |
| `npm test`                                    | component tests (Vitest + Testing Library, jsdom)                                                                                                                                                                                                     |
| `npm run test:e2e`                            | Playwright against this app's production build (preview on :4273). Needs a running API on the isolated E2E database, reached over HTTP at `E2E_API_URL` (default http://localhost:4001); in the backend project: `npm run build && npm run start:e2e` |
| `npm run lint` / `typecheck` / `format:check` | ESLint (incl. accessibility rules), `tsc -b`, Prettier                                                                                                                                                                                                |
| `npm run build` / `preview`                   | production build in `dist/`; preview on :4273                                                                                                                                                                                                         |

E2E projects: chromium, firefox, mobile, webkit. WebKit needs system libraries once: `sudo npx playwright install-deps webkit`.

## Structure

`src/app` routes · `src/pages/<page>` (lazy-loaded, export `Component`) · `src/features/<area>` (components + `api.ts` hooks) · `src/lib/api` the only HTTP client · `src/styles/tokens.css` design tokens ([design system](https://github.com/sanjoprajol12/Road-trip-web/tree/develop/docs/design/DESIGN_SYSTEM.md) in the backend repository).

## Deployment shape

Use the live HTML server for deployment after `npm run build`. It reads current metadata from the public API and serves the built files. Keep the reverse proxy rule for `/api/*`, including rider cookies, and send other requests to the HTML server.

```sh
PUBLIC_ORIGIN=https://rides.example.com API_ORIGIN=http://127.0.0.1:4000 npm run serve
```

Set `PUBLIC_ORIGIN` to the real HTTPS rider origin so canonical and social image URLs never depend on incoming request headers. The server binds to `127.0.0.1:4273` by default. Set `HOST` and `PORT` if the approved host requires a different listener. The existing Vite preview remains the local client-rendered preview.

Initial HTML includes metadata for the homepage, public directories, and published destination and route details. Unpublished detail pages return 404 and account pages, rider profiles, and private trip pages include noindex. The server reads public API data for each document request and sends HTML with no-store. During maintenance or an API outage, public document requests return 503 with a retry hint and noindex.

Before release, run the read-only check through the rider proxy. Give it a published route or destination and, optionally, a known unpublished detail path.

```sh
PUBLIC_ORIGIN=https://rides.example.com node scripts/check-release.mjs /routes/published-slug /routes/unpublished-slug
```

The check exits with a nonzero status if API forwarding, canonical or sharing metadata, JavaScript delivery, the account noindex header, or the offline pack redirect fails. When given an unpublished path, it also verifies the noindex 404 and absence of a canonical URL.
