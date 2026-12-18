import type { ReactNode } from 'react';
import { useState } from 'react';
import { useSite } from './hooks/useSite';

export function FrontImage({
  slot,
  className,
  fallback = null,
}: {
  slot: string;
  className: string;
  fallback?: ReactNode;
}) {
  const site = useSite().data;
  const [failed, setFailed] = useState<string>();
  const id = site?.front?.images?.[slot];
  const item = site?.frontMedia?.find((row) => row.id === id);
  if (!item || failed === item.id) return fallback;
  return (
    <img
      src={'/api/v1/media/' + item.id + '/image'}
      alt={slot === 'logo' ? '' : item.alt}
      title={item.credit ?? undefined}
      className={className}
      onError={() => setFailed(item.id)}
    />
  );
}
export function Artwork({ account = false }: { account?: boolean }) {
  return (
    <div
      className={
        account
          ? 'relative h-24 sm:h-36 lg:h-auto lg:min-h-[32rem]'
          : 'relative aspect-[1.55/1] sm:aspect-[2/1] lg:aspect-auto lg:min-h-[29rem]'
      }
    >
      <FrontImage
        slot={account ? 'account' : 'banner'}
        className="absolute inset-0 size-full object-cover"
        fallback={<img className="absolute inset-0 size-full object-cover" alt="" src="/himalaya.svg" />}
      />
    </div>
  );
}
export function DirectoryIntro({ page }: { page: string }) {
  const intro = useSite().data?.front?.copy?.[page + 'Intro'];
  return (
    <>
      <FrontImage slot={page + 'Cover'} className="my-5 max-h-80 w-full rounded-md object-cover" />
      {intro && <p className="my-5 max-w-prose whitespace-pre-line wrap-anywhere">{intro}</p>}
    </>
  );
}
