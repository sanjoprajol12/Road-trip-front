// Keep the bearer credential in this tab's memory only. Never persist it or send it in a URL.
let token: string | undefined;
export function capturePreview() {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith('#preview=')) return;
  window.history.replaceState(window.history.state, '', pathname + search);
  const value = hash.slice('#preview='.length);
  token = /^\d{13}\.[\w-]{43}$/.test(value) ? value : undefined;
}
export function previewAuthorization() {
  if (token && Number(token.split('.')[0]) <= Date.now()) token = undefined;
  return token ? 'Bearer ' + token : undefined;
}
