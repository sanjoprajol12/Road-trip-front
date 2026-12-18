import { Link, useParams } from 'react-router';
import { content } from '../../i18n/content';
import { roads as s } from '../../i18n/roads';
import { Privacy, ExpertReviews } from '../../features/account/Privacy';
import { Inbox } from '../../features/account/Inbox';
import { Claims } from '../../features/account/Claims';
import { ActivityList } from '../../features/account/ActivityList';
import { DevicesList } from '../../features/account/DevicesList';
import { ChangePasswordForm } from '../../features/account/ChangePasswordForm';
import { ProfileForm } from '../../features/account/ProfileForm';
import { RequireRider } from '../../features/account/RequireRider';
import { t } from '../../i18n/en';

const sections = {
  profile: {
    label: t.profile.heading,
    render: () => (
      <section aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="font-display text-2xl font-bold uppercase">
          {t.profile.heading}
        </h2>
        <div className="mt-4">
          <ProfileForm />
        </div>
      </section>
    ),
  },
  password: {
    label: t.password.heading,
    render: () => (
      <section aria-labelledby="password-heading">
        <h2 id="password-heading" className="font-display text-2xl font-bold uppercase">
          {t.password.heading}
        </h2>
        <p className="mt-2 max-w-[68ch] text-muted">{t.password.intro}</p>
        <div className="mt-4">
          <ChangePasswordForm />
        </div>
      </section>
    ),
  },
  devices: {
    label: t.devices.heading,
    render: () => (
      <section aria-labelledby="devices-heading">
        <h2 id="devices-heading" className="font-display text-2xl font-bold uppercase">
          {t.devices.heading}
        </h2>
        <p className="mt-2 max-w-[68ch] text-muted">{t.devices.intro}</p>
        <div className="mt-4">
          <DevicesList />
        </div>
      </section>
    ),
  },
  activity: {
    label: t.activity.heading,
    render: () => (
      <section aria-labelledby="activity-heading">
        <h2 id="activity-heading" className="font-display text-2xl font-bold uppercase">
          {t.activity.heading}
        </h2>
        <p className="mt-2 max-w-[68ch] text-muted">{t.activity.intro}</p>
        <div className="mt-4">
          <ActivityList />
        </div>
      </section>
    ),
  },
  notifications: { label: s.inbox, render: () => <Inbox /> },
  claims: { label: s.claim, render: () => <Claims /> },
  reviews: { label: content.review, render: () => <ExpertReviews /> },
  privacy: { label: content.privacy, render: () => <Privacy /> },
};

export function Component() {
  const { section } = useParams();
  const current =
    section && Object.hasOwn(sections, section) ? (section as keyof typeof sections) : 'profile';
  const Content = sections[current].render;
  return (
    <main id="main" className="mx-auto w-full max-w-[72rem] px-4 py-7 sm:py-10 sm:px-6 lg:px-8">
      <h1 className="text-[clamp(2rem,4vw,3rem)] leading-tight font-bold tracking-tight">
        {t.profile.title}
      </h1>
      <RequireRider>
        <p className="mt-4 max-w-[68ch] text-muted">{t.profile.intro}</p>
        <div className="mt-6 grid items-start gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6">
          <nav
            aria-label={s.accountSections}
            className="grid grid-cols-2 gap-1 rounded-md border border-line bg-page p-2 sm:grid-cols-4 lg:grid-cols-1"
          >
            {Object.entries(sections).map(([id, { label }]) => (
              <Link
                key={id}
                to={'/account/' + id}
                aria-current={current === id ? 'page' : undefined}
                className={
                  'inline-flex min-h-11 items-center rounded-sm px-3 py-2 text-sm font-semibold wrap-anywhere ' +
                  (current === id ? 'bg-crimson-wash text-crimson-deep' : 'hover:bg-surface-sunken')
                }
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="min-w-0 rounded-md border border-line bg-page p-4 sm:p-7">
            <Content key={current} />
          </div>
        </div>
      </RequireRider>
    </main>
  );
}
