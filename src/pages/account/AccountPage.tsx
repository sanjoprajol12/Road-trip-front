import { ChangePassword } from '../../features/account/ChangePassword';
import { RequireRider } from '../../features/account/RequireRider';
import { RiderDevices } from '../../features/account/RiderDevices';
import { RiderLoginActivity } from '../../features/account/RiderLoginActivity';
import { RiderProfile } from '../../features/account/RiderProfile';
import { t } from '../../i18n/en';

export function Component() {
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold uppercase">
        {t.profile.title}
      </h1>
      <div className="mt-8">
        <RequireRider>
          <div className="flex flex-col gap-10">
            <RiderProfile />
            <ChangePassword />
            <RiderDevices />
            <RiderLoginActivity />
          </div>
        </RequireRider>
      </div>
    </main>
  );
}
