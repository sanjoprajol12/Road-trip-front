import { t } from '../../i18n/en';

// S1.4-P8: how the Devices list names a session and its times. The API stores the browser's user-agent string;
// the page shows only a short name made from it, never the raw string. No dependency: a few known patterns.

const when = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kathmandu',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
/** "6 Dec 2026, 14:05" in Nepal time. */
export const nepalTime = (iso: string) => when.format(new Date(iso));

const BROWSERS: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/Android/, 'Android'],
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Windows/, 'Windows'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
];
const find = (ua: string, list: [RegExp, string][]) => list.find(([re]) => re.test(ua))?.[1];

/** A short name for the browser the session was opened in ("Firefox on Windows"); never the raw string. */
export function deviceName(userAgent: string | null): string {
  if (!userAgent) return t.devices.unknown;
  const browser = find(userAgent, BROWSERS);
  const os = find(userAgent, SYSTEMS);
  if (browser && os) return t.devices.on(browser, os);
  return browser ?? os ?? t.devices.unknown;
}

/** A phone or tablet, for the icon only. */
export const isPhone = (ua: string | null) => !!ua && /Mobile|Android|iPhone|iPad|iPod/.test(ua);
