import { d } from '../../i18n/demo.en';

/** "today", "1 day ago", "5 months ago": the age in words beside every observation (DESIGN_SYSTEM §2). */
export function ageInWords(days: number) {
  if (days === 0) return d.age.today;
  if (days < 30) return d.age.days(days);
  if (days < 365) return d.age.months(Math.floor(days / 30));
  return d.age.years(Math.floor(days / 365));
}
