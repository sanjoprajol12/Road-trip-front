import { Artwork } from '../../features/site/FrontImage';
import { useSite } from '../../features/site/hooks/useSite';
import { ForgotPassword } from '../../features/account/ForgotPassword';
import { t } from '../../i18n/en';

// Forgot password (S1.4-P5).
export function Component() {
  const front = useSite().data?.front;
  const showImage = !front?.hidden?.includes('accountImage');
  return (
    <main
      id="main"
      className="entry-page flex flex-1 items-start justify-center bg-surface-subtle px-4 py-6 sm:py-12"
    >
      <div
        className={
          'grid w-full overflow-hidden rounded-md border border-line bg-page ' +
          (showImage ? 'max-w-5xl lg:grid-cols-[44%_56%]' : 'max-w-xl')
        }
      >
        {showImage && <Artwork account />}
        <div className="min-w-0 p-6 sm:p-10">
          <h1 className="font-display text-[clamp(2rem,3.5vw,2.65rem)] leading-[0.95] font-bold uppercase">
            {front?.labels?.forgot ?? t.forgot.title}
          </h1>
          <div className="mt-8">
            <ForgotPassword />
          </div>
        </div>
      </div>
    </main>
  );
}
