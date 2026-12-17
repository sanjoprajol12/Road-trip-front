import { apiGet } from '../../../lib/api/client';
import type { components } from '../../../lib/api/schema';

// GET /site: public settings (name, registration switch, rider email confirmation mode).
export type SiteSettings = components['schemas']['SiteSettings']['data'];

export const getSite = (signal?: AbortSignal) =>
  apiGet<components['schemas']['SiteSettings']>('/site', signal).then((r) => r.data);
