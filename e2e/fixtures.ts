import { readFileSync } from 'node:fs';
import type { TestInfo } from '@playwright/test';

// Rider fixtures for this run (S1.4, owner decision 2026-12-03), created on the E2E database by the backend's
// E2E-only script (`npm run e2e:rider-fixtures`) and passed here by path only. The file holds one throwaway
// password: it lives outside the repositories, is never logged or uploaded, and global-teardown deletes it.
export interface FixtureRider {
  id: string;
  email: string;
  displayName: string;
  username: string | null;
}
export interface RiderSet {
  password: string;
  /** Confirmed riders, one per purpose, so no two tests share a rider whose state one of them changes. */
  riders: {
    header: FixtureRider;
    existing: FixtureRider;
    ridepack: FixtureRider;
    experience: FixtureRider;
    draft: FixtureRider;
    journey: FixtureRider;
    observation: FixtureRider;
    serviceflag: FixtureRider;
    inboxprefs: FixtureRider;

    signin: FixtureRider;
    next: FixtureRider;
    /** Status deactivated: sign-in is refused with its own message (S1.4-P4). */
    deactivated: FixtureRider;
    /** Email not confirmed: the banner, a new link, and confirmation (S1.4-P3). */
    unconfirmed: FixtureRider;
    /** Forgot and reset password; its password changes during the run (S1.4-P5). */
    reset: FixtureRider;
    /** Edits its profile (S1.4-P6). */
    profile: FixtureRider;
    /** Already has a username, which `profile` then tries to take (S1.4-P6). */
    taken: FixtureRider;
    /** Changes its password; its password changes during the run (S1.4-P7). */
    changer: FixtureRider;
    /** Signed in on several devices, then signs them out (S1.4-P8). */
    devices: FixtureRider;
    /** One wrong password, then signed in: its sign-in activity (S1.4-P9). */
    activity: FixtureRider;
  };
}

export function riderSet(info: TestInfo): RiderSet {
  const path = process.env.E2E_RIDER_FIXTURES;
  if (!path) throw new Error('E2E_RIDER_FIXTURES is not set (see e2e/global-setup.ts)');
  const set = (JSON.parse(readFileSync(path, 'utf8')) as { sets: Record<string, RiderSet> }).sets[
    info.project.name
  ];
  if (!set) throw new Error(`no rider fixtures for the "${info.project.name}" project; add it to --sets`);
  return set;
}
