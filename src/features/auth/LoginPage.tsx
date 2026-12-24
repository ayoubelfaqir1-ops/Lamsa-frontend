import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { ApiError } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Status';
import { email, required, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';
import { AuthSplit } from './AuthSplit';
import { GoogleButton } from './GoogleButton';
import { nextPage } from './nextPage';
import { useAuth, useGoogleLogin, useLogin } from './queries';

export function LoginPage() {
  usePageTitle('Log in');
  const [params] = useSearchParams();
  const next = params.get('next');
  const [shown, setShown] = useState(false);
  const { user } = useAuth();
  const login = useLogin();
  const google = useGoogleLogin();
  const form = useForm({ email: '', password: '' }, { email, password: required('Enter your password.') });

  if (user) return <Navigate to={nextPage(next, user)} replace />;

  const googleError = google.error instanceof ApiError ? google.error.message : '';
  const keepNext = next ? `?next=${encodeURIComponent(next)}` : '';

  return (
    <AuthSplit photo="potter" title="Log in">
      <GoogleButton onToken={(id_token) => google.mutate({ id_token })} />
      {(form.formError || googleError) && (
        <div className="mb-5">
          <Notice tone="error">{form.formError || googleError}</Notice>
        </div>
      )}
      <form noValidate onSubmit={form.submit((values) => login.mutateAsync(values))} className="grid gap-5">
        <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <Field label="Password" type={shown ? 'text' : 'password'} autoComplete="current-password" {...form.field('password')} />
        <button type="button" className="link-caps min-h-11 justify-self-start" onClick={() => setShown(!shown)}>
          {shown ? 'Hide password' : 'Show password'}
        </button>
        <Button type="submit" busy={form.busy || google.isPending}>Log in</Button>
      </form>
      <p className="mt-6">
        New to Lamsa?{' '}
        <Link to={`/signup${keepNext}`} className="font-semibold underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthSplit>
  );
}
