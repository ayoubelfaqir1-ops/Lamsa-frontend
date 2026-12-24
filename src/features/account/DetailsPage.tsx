import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/api/client';
import type { User } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Field, TextArea } from '@/components/ui/Field';
import { Loading, Notice } from '@/components/ui/Status';
import { PasswordFields } from '@/features/auth/PasswordFields';
import { meKeys, useAuth } from '@/features/auth/queries';
import { newPassword, required, samePassword, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';

export function DetailsPage() {
  usePageTitle('My details');
  const { user } = useAuth();
  if (!user) return <Loading />;
  return (
    <div className="grid max-w-2xl gap-12">
      <ProfileForm user={user} />
      <PasswordForm />
    </div>
  );
}

function ProfileForm({ user }: { user: User }) {
  const client = useQueryClient();
  const [saved, setSaved] = useState(false);
  const form = useForm(
    { name: user.name, phone: user.phone ?? '', address: user.address ?? '' },
    { name: required('Enter your name.') },
  );
  const save = useMutation({
    mutationFn: (body: Partial<Record<'name' | 'phone' | 'address', string | null>>) => api<{ user: User }>('/auth/profile', { method: 'PUT', body }),
    onSuccess: (answer) => client.setQueryData(meKeys.user, answer.user),
  });
  return (
    <form
      noValidate
      className="grid gap-5"
      onChange={() => setSaved(false)}
      onSubmit={form.submit(async ({ name, phone, address }) => {
        await save.mutateAsync({ name, phone: phone || null, address: address || null });
        setSaved(true);
      })}
    >
      <h2 className="text-lg font-semibold">Your information</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Full name" autoComplete="name" {...form.field('name')} />
        <Field label="Phone" type="tel" autoComplete="tel" maxLength={20} {...form.field('phone')} />
      </div>
      <div>
        <p className="font-semibold">Email</p>
        <p className="mt-1 text-mute">{user.email}</p>
      </div>
      <TextArea label="Delivery address" rows={3} maxLength={500} autoComplete="street-address" {...form.field('address')} />
      {form.formError && <Notice tone="error">{form.formError}</Notice>}
      <div className="flex items-center gap-5">
        <Button type="submit" busy={form.busy}>Save changes</Button>
        {saved && <p role="status" className="font-semibold">Saved.</p>}
      </div>
    </form>
  );
}

function PasswordForm() {
  const [changed, setChanged] = useState(false);
  const form = useForm(
    { current_password: '', password: '', password_confirmation: '' },
    { current_password: required('Enter your current password.'), password: newPassword, password_confirmation: samePassword },
  );
  return (
    <form
      noValidate
      className="grid gap-5 border-t border-line pt-10"
      onChange={() => setChanged(false)}
      onSubmit={form.submit(async (values) => {
        await api('/auth/password', { method: 'PUT', body: values });
        form.reset();
        setChanged(true);
      })}
    >
      <h2 className="text-lg font-semibold">Password</h2>
      <Field label="Current password" type="password" autoComplete="current-password" {...form.field('current_password')} />
      <PasswordFields isNew password={form.field('password')} repeat={form.field('password_confirmation')} />
      {form.formError && <Notice tone="error">{form.formError}</Notice>}
      <div className="flex flex-wrap items-center gap-5">
        <Button type="submit" busy={form.busy}>Change password</Button>
        {changed && <p role="status" className="font-semibold">Your password is changed.</p>}
      </div>
    </form>
  );
}
