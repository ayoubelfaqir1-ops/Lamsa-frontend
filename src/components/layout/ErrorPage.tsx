import { isRouteErrorResponse, useRouteError } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/lib/usePageTitle';

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="page-x flex flex-col items-center gap-6 py-28 text-center">
      <h1 className="title-page">We can’t find this page</h1>
      <p className="reading">It may have moved, or the piece may be sold.</p>
      <ButtonLink to="/shop">Shop all pieces</ButtonLink>
    </div>
  );
}

export function ErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return (
    <div className="page-x flex flex-col items-center gap-6 py-28 text-center">
      <h1 className="title-page">Something went wrong</h1>
      <p className="reading">Reload the page. If it happens again, go back to Home.</p>
      <a href="/" className="link-caps">Back to Home</a>
    </div>
  );
}
