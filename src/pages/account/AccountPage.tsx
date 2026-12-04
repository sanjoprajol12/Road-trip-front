import { ChangePasswordForm } from '../../features/account/ChangePasswordForm';
import { ProfileForm } from '../../features/account/ProfileForm';
import { RequireRider } from '../../features/account/RequireRider';
import { t } from '../../i18n/en';

// Your account: the profile (S1.4-P6) and the password (S1.4-P7). Later parts add devices and sign-in activity.
export function Component() {
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold uppercase">
        {t.profile.title}
      </h1>
      <RequireRider>
        <p className="mt-4 max-w-[68ch] text-muted">{t.profile.intro}</p>
        <section aria-labelledby="profile-heading" className="mt-8">
          <h2 id="profile-heading" className="font-display text-2xl font-bold uppercase">
            {t.profile.heading}
          </h2>
          <div className="mt-4">
            <ProfileForm />
          </div>
        </section>
        <section aria-labelledby="password-heading" className="mt-12 border-t border-line pt-8">
          <h2 id="password-heading" className="font-display text-2xl font-bold uppercase">
            {t.password.heading}
          </h2>
          <p className="mt-2 max-w-[68ch] text-muted">{t.password.intro}</p>
          <div className="mt-4">
            <ChangePasswordForm />
          </div>
        </section>
      </RequireRider>
    </main>
  );
}
