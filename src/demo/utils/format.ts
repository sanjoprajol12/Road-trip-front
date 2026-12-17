// Number and date formatting for the preview. Dates are shown in Nepal time with the full date in <time>.
const km = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
const npr = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kathmandu',
});

export const formatKm = (n: number) => `${km.format(n)} km`;
export const formatNpr = (n: number) => `NPR ${npr.format(n)}`;
export const formatMetres = (n: number) => `${npr.format(n)} m`;
export const formatDate = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));

export function formatHours(h: number) {
  const whole = Math.floor(h);
  const minutes = Math.round((h - whole) * 60);
  return minutes ? `${whole} h ${minutes} min` : `${whole} h`;
}
