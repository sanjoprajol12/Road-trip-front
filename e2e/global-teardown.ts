import { rmSync } from 'node:fs';

// The rider fixtures hold a throwaway password for E2E accounts: delete them after the run.
export default function globalTeardown() {
  const path = process.env.E2E_RIDER_FIXTURES;
  if (path) rmSync(path, { force: true });
}
