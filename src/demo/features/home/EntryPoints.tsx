import { d } from '../../../i18n/demo.en';
import { TextLink } from '../../components/TextLink';

export function EntryPoints() {
  const items = [
    { title: d.home.prepareTitle, body: d.home.prepareBody, to: '/demo/safety', link: d.home.prepareLink },
    {
      title: d.home.communityTitle,
      body: d.home.communityBody,
      to: '/demo/experiences',
      link: d.home.communityLink,
    },
  ];
  return (
    <div className="grid gap-8 border-t border-line pt-8 md:grid-cols-2">
      {items.map((item) => (
        <section key={item.to} aria-label={item.title} className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold">{item.title}</h2>
          <p className="max-w-[60ch] text-muted">{item.body}</p>
          <p>
            <TextLink to={item.to}>{item.link}</TextLink>
          </p>
        </section>
      ))}
    </div>
  );
}
