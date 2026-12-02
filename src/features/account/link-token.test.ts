// Copied from the staff portal and adapted to the public site's link page (TD-01).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The module keeps the token in module memory, so each test loads a fresh copy.
async function load() {
  vi.resetModules();
  return import('./link-token');
}
const TOKEN = 'abcdefghijklmnopqrstuvwxyz012345';

describe('link tokens (B9)', () => {
  beforeEach(() => {
    vi.spyOn(Storage.prototype, 'setItem');
  });
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('removes the fragment at once and hands the token over exactly once', async () => {
    window.history.replaceState({ idx: 3 }, '', `/verify-email?x=1#token=${TOKEN}`);
    const m = await load();
    expect(m.captureLinkToken()).toBe(true);
    expect(window.location.hash).toBe('');
    expect(window.location.href).not.toContain(TOKEN);
    expect(window.location.search).toBe('?x=1');
    expect(window.history.state).toEqual({ idx: 3 }); // the router's history entry is kept
    expect(m.hasLinkToken('/verify-email')).toBe(true);
    expect(m.takeLinkToken('/sign-in')).toBeNull();
    expect(m.takeLinkToken('/verify-email')).toBe(TOKEN);
    expect(m.takeLinkToken('/verify-email')).toBeNull();
    expect(m.hasLinkToken('/verify-email')).toBe(false);
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });

  it('clears a malformed fragment on a link page and holds nothing', async () => {
    window.history.replaceState(null, '', '/verify-email#token=short');
    const m = await load();
    expect(m.captureLinkToken()).toBe(false);
    expect(window.location.hash).toBe('');
    expect(m.takeLinkToken('/sign-in')).toBeNull();
  });

  it('leaves other pages and fragments alone', async () => {
    window.history.replaceState(null, '', `/#token=${TOKEN}`);
    const m = await load();
    expect(m.captureLinkToken()).toBe(false);
    expect(window.location.hash).toBe(`#token=${TOKEN}`);
    expect(m.takeLinkToken('/verify-email')).toBeNull();
  });
});
