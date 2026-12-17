// Fixture dates are relative to the day the preview is opened, so freshness labels stay meaningful during a
// demonstration. They are illustrative, like every other fixture value.
const DAY = 24 * 60 * 60 * 1000;

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const daysAgo = (n: number, now = Date.now()) => isoDay(now - n * DAY);
export const daysAhead = (n: number, now = Date.now()) => isoDay(now + n * DAY);
