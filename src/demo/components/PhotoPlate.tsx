import { ImageOff } from 'lucide-react';
import { d } from '../../i18n/demo.en';

// DESIGN_SYSTEM §8 partial data: no photo yet means a typographic plate, never stock imagery.
export function PhotoPlate({ name, compact = false }: { name: string; compact?: boolean }) {
  return (
    <div
      className={`flex flex-col justify-end rounded-md bg-night p-4 text-night-text ${compact ? 'aspect-[16/9]' : 'aspect-[21/9] min-h-40'}`}
    >
      <p className="font-display text-2xl leading-none font-bold uppercase sm:text-3xl">{name}</p>
      <p className="mt-2 flex items-center gap-1 text-sm text-night-muted">
        <ImageOff aria-hidden="true" size={16} strokeWidth={1.75} />
        {d.photo.none}
      </p>
      {!compact && <p className="text-sm text-night-muted">{d.photo.noneBody}</p>}
    </div>
  );
}
