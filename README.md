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

Static `dist/` + a host rule that forwards `/api/*` to the backend and falls back to `index.html` (TD-10). The deployment config is written when the host is chosen (Q-19).
