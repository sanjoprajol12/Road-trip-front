import { CalendarCheck, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/Button';
import { d } from '../../../i18n/demo.en';
import { DemoBadge } from '../../components/DemoBadge';
import { PhotoPlate } from '../../components/PhotoPlate';
import type { Destination } from '../../fixtures/types';
import { formatDate } from '../../utils/format';
import { useTrip } from '../trips/useTrip';

export function DestinationHeader({ destination: dest }: { destination: Destination }) {
  const { dispatch } = useTrip();
  const [added, setAdded] = useState(false);
  return (
    <header className="flex flex-col gap-4">
      <PhotoPlate name={dest.name} />
      <DemoBadge />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
            {dest.district} · {dest.province}
          </p>
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.95] font-bold uppercase">
            {dest.name}
          </h1>
        </div>
        <Button
          onClick={() => {
            dispatch({ type: 'addDestination', slug: dest.slug });
            setAdded(true);
          }}
        >
          <Plus aria-hidden="true" size={20} strokeWidth={1.75} />
          {d.destination.addToTrip}
        </Button>
      </div>
      <p role="status" className="font-semibold text-success">
        {added ? d.destination.added : ''}
      </p>
      <p className="max-w-[68ch] font-serif text-lg leading-relaxed">{dest.summary}</p>
      <p className="flex items-center gap-1 text-sm text-muted">
        <CalendarCheck aria-hidden="true" size={16} strokeWidth={1.75} />
        {d.destination.reviewed} <time dateTime={dest.reviewedOn}>{formatDate(dest.reviewedOn)}</time>
      </p>
    </header>
  );
}
