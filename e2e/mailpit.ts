// Reads the emails the API sent during a browser test (S1.4, owner decision 1): the backend's worker delivers
// them to Mailpit (locally the native Mailpit; in CI a service container). Only the E2E database's emails go
// there. Message text is read in the test process and never printed: it holds one-time links.
const base = process.env.MAILPIT_URL ?? 'http://localhost:8035';

interface Summary {
  ID: string;
  Subject: string;
}

/** The newest email to this address, waiting up to `timeoutMs` for the worker to deliver it. */
export async function latestEmailTo(
  to: string,
  timeoutMs = 20_000,
): Promise<{ subject: string; text: string }> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const res = await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`);
    if (!res.ok) throw new Error(`Mailpit answered ${res.status} at ${base} (set MAILPIT_URL to change it)`);
    const { messages } = (await res.json()) as { messages: Summary[] };
    if (messages.length) {
      const msg = (await (await fetch(`${base}/api/v1/message/${messages[0]!.ID}`)).json()) as {
        Subject: string;
        Text: string;
        HTML: string;
      };
      for (const path of ['/verify-email', '/reset-password']) {
        if (!msg.Text.includes(path + '#token=')) continue;
        const link = linkIn(msg.Text, path);
        if (!msg.HTML?.includes('href="' + link + '"')) {
          throw new Error('The HTML action and plain-text account link must match.');
        }
      }
      return { subject: msg.Subject, text: msg.Text };
    }
    if (Date.now() > deadline) throw new Error(`no email to ${to} within ${timeoutMs} ms`);
    await new Promise((r) => setTimeout(r, 500));
  }
}

/** The one-time link to `path` in an email's text (for example /verify-email#token=…). */
export function linkIn(text: string, path: string): string {
  const m = new RegExp(`https?://\\S+${path.replace(/[/]/g, '\\/')}#token=\\S+`).exec(text);
  if (!m) throw new Error(`no ${path} link in the email`);
  return m[0];
}
