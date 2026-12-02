// Where to go after signing in (S1.4-P4): only a path on this site, never another site (no open redirect).
// "/account" is accepted; "//evil.example", "/\evil.example", "https://…" and anything else give "/".
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  // A control character or a backslash anywhere could be read as a different address by some browsers.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\\]/.test(value)) return '/';
  return value;
}
