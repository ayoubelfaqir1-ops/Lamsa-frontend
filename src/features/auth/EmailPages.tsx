import { useLocation, useSearchParams } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/lib/usePageTitle';
import { AuthSplit } from './AuthSplit';

export function CheckEmailPage() {
  usePageTitle('Confirm your email');
  const address = (useLocation().state as { email?: string } | null)?.email;
  return (
    <AuthSplit
      photo="weaver"
      title="Confirm your email"
      intro={<>We sent a link to {address ? <strong className="font-semibold">{address}</strong> : 'your email'}. Open it to finish creating your account.</>}
    >
      <p className="mb-7 text-center text-mute">
        Nothing after a few minutes? Look in your spam folder. You can also log in again, and we’ll send you a new link.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink to="/login">Log in</ButtonLink>
        <ButtonLink to="/" look="secondary">Back to Home</ButtonLink>
      </div>
    </AuthSplit>
  );
}

/** The backend can send people here after the email link, with ?status=invalid when the link has expired. */
export function EmailConfirmedPage() {
  const invalid = useSearchParams()[0].get('status') === 'invalid';
  usePageTitle(invalid ? 'Link expired' : 'Email confirmed');
  return (
    <AuthSplit
      photo="workshop"
      title={invalid ? 'This link has expired' : 'Your email is confirmed'}
      intro={
        invalid
          ? 'Log in with your email and password, and we’ll send you a new link.'
          : 'Your account is ready. Log in to buy, bid and save the pieces you like.'
      }
    >
      <div className="flex justify-center">
        <ButtonLink to="/login">Log in</ButtonLink>
      </div>
    </AuthSplit>
  );
}
