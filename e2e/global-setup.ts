import { statSync } from 'node:fs';

// Fails fast with a clear message when the API or the rider fixtures this app's tests depend on are missing.
export default async function globalSetup() {
  const apiUrl = process.env.E2E_API_URL ?? 'http://localhost:4001';
  try {
    const res = await fetch(`${apiUrl}/health/ready`);
    if (!res.ok) throw new Error(`answered ${res.status}`);
  } catch (err) {
    throw new Error(
      `E2E needs the API at ${apiUrl} (set E2E_API_URL to change it): ${(err as Error).message}. ` +
        'Start it in the backend project with `npm run build && npm run start:e2e`.',
      { cause: err },
    );
  }
  const fixtures = process.env.E2E_RIDER_FIXTURES;
  if (!fixtures)
    throw new Error(
      'E2E_RIDER_FIXTURES is not set. In the backend project run ' +
        '`npm run e2e:rider-fixtures -- --out <file outside the repositories> --sets chromium,firefox,webkit,mobile`, ' +
        'then set E2E_RIDER_FIXTURES to that file.',
    );
  // POSIX systems (CI, Linux, macOS): only the owner may read the file. Windows has no POSIX modes (the
  // mode reads 666 whatever was set); there the file must sit in the user's own temporary folder.
  const mode = statSync(fixtures).mode & 0o777;
  if (process.platform !== 'win32' && mode !== 0o600)
    throw new Error(`the rider fixtures file must have mode 0600, not ${mode.toString(8)}`);
}
