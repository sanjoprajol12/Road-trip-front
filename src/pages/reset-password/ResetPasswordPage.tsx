import { ResetPassword } from '../../features/account/ResetPassword';
import { t } from '../../i18n/en';

// Reset password from the emailed link (S1.4-P5).
export function Component() {
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold uppercase">
        {t.reset.title}
      </h1>
      <div className="mt-8">
        <ResetPassword />
      </div>
    </main>
  );
}
