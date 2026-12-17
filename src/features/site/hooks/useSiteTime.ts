import { useMemo } from 'react';
import { useSite } from './useSite';

export function siteTime(timeZone = 'Asia/Kathmandu', dateFormat = 'day-month-year') {
  const isoOrder = dateFormat === 'year-month-day';
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: isoOrder ? '2-digit' : 'numeric',
    month: isoOrder ? '2-digit' : 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  return (iso: string) => {
    const date = new Date(iso);
    if (!isoOrder) return formatter.format(date);
    const p = Object.fromEntries(formatter.formatToParts(date).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}, ${p.hour}:${p.minute}`;
  };
}

export function useSiteTime() {
  const { data } = useSite();
  return useMemo(() => siteTime(data?.timeZone, data?.dateFormat), [data?.timeZone, data?.dateFormat]);
}
