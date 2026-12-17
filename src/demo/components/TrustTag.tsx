import { Landmark, TriangleAlert, User, Users } from 'lucide-react';
import { d } from '../../i18n/demo.en';
import type { Trust } from '../fixtures/types';

// DESIGN_SYSTEM §7 TrustTag: the label says it all; danger always has an icon and a word.
const look = {
  unverified: { Icon: User, tone: 'text-muted' },
  corroborated: { Icon: Users, tone: 'text-success' },
  officially_sourced: { Icon: Landmark, tone: 'text-info' },
  flagged: { Icon: TriangleAlert, tone: 'text-danger' },
} as const;

export function TrustTag({ trust }: { trust: Trust }) {
  const { Icon, tone } = look[trust];
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-semibold ${tone}`}>
      <Icon aria-hidden="true" size={16} strokeWidth={1.75} />
      {d.trust[trust]}
    </span>
  );
}
