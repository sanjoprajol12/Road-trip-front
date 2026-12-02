import { SignUpForm } from '../../features/account/SignUpForm';
import { t } from '../../i18n/en';

// Sign up (S1.4-P2).
export function Component() {
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold uppercase">
        {t.signUp.title}
      </h1>
      <p className="mt-4 max-w-[68ch] text-muted">{t.signUp.intro}</p>
      <div className="mt-8">
        <SignUpForm />
      </div>
    </main>
  );
}
