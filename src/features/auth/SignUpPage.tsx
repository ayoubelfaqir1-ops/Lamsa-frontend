import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { ApiError } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Status';
import { email, newPassword, required, samePassword, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';
import { AuthSplit } from './AuthSplit';
import { GoogleButton } from './GoogleButton';
import { nextPage } from './nextPage';
import { PasswordFields } from './PasswordFields';
import { useAuth, useGoogleLogin, useRegister } from './queries';

export function SignUpPage() {
  usePageTitle('Create an account');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const google = useGoogleLogin();
  const register = useRegister();
  const form = useForm(
    { name: '', email: '', password: '', password_confirmation: '' },
    { name: required('Enter your name.'), email, password: newPassword, password_confirmation: samePassword },
  );

  if (user) return <Navigate to={nextPage(params.get('next'), user)} replace />;
  const googleError = google.error instanceof ApiError ? google.error.message : '';

  return (
    <AuthSplit photo="loom" title="Create an account" intro="To buy, bid and save the pieces you like.">
      <GoogleButton onToken={(id_token) => google.mutate({ id_token })} />
      {(form.formError || googleError) && (
        <div className="mb-5">
          <Notice tone="error">{form.formError || googleError}</Notice>
        </div>
      )}
      <form
        noValidate
        className="grid gap-5"
        onSubmit={form.submit(async (values) => {
          await register.mutateAsync({ ...values, role: 'buyer' });
          navigate('/check-email', { state: { email: values.email } });
        })}
      >
        <Field label="Full name" autoComplete="name" {...form.field('name')} />
        <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
        <PasswordFields password={form.field('password')} repeat={form.field('password_confirmation')} />
        <Button type="submit" busy={form.busy}>Create account</Button>
      </form>
      <p className="mt-6">
        Already have an account? <Link to="/login" className="font-semibold underline underline-offset-4">Log in</Link>
      </p>
      <p className="mt-4">
        Selling your own craft? <Link to="/join" className="font-semibold underline underline-offset-4">Join as a maker</Link>
      </p>
    </AuthSplit>
  );
}
