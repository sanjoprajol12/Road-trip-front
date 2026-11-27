import { Link } from 'react-router';

export function Component() {
  return (
    <main id="main" className="mx-auto max-w-[78rem] px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold uppercase">Page not found</h1>
      <p className="mt-4 text-muted">This address does not match any page.</p>
      <Link to="/" className="mt-6 inline-block font-semibold text-crimson-deep underline underline-offset-4">
        Go to the home page
      </Link>
    </main>
  );
}
