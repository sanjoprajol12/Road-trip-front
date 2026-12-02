import { SignInForm } from '../../features/account/SignInForm';
import { t } from '../../i18n/en';

// Sign in (S1.4-P4).
export function Component() {
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold uppercase">
        {t.signIn.title}
      </h1>
      <div className="mt-8">
        <SignInForm />
      </div>
    </main>
  );
}
