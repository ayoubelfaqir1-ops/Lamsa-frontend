import { useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Field, Select, TextArea } from '@/components/ui/Field';
import { Crumbs, PageBody, PageTitle } from '@/components/ui/Section';
import { Notice } from '@/components/ui/Status';
import { email, newPassword, required, samePassword, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';
import { PasswordFields } from './PasswordFields';
import { useRegister } from './queries';

const CRAFTS = ['Pottery', 'Ceramics', 'Weaving', 'Leather', 'Jewelry', 'Woodwork', 'Another craft'];
const REASONS = [
  { title: 'Your own shop', text: 'Your name, your story and your pieces on one page.' },
  { title: 'Your prices', text: 'Sell at a fixed price or put a piece up for auction.' },
  { title: 'Direct to buyers', text: 'No middleman between your workshop and the person who buys.' },
];

export function JoinPage() {
  usePageTitle('Join as a maker');
  const [sent, setSent] = useState(false);
  const register = useRegister();
  const form = useForm(
    { name: '', phone: '', email: '', password: '', password_confirmation: '', craft_type: '', city: '', region: '', bio: '' },
    {
      name: required('Enter your name.'),
      email,
      password: newPassword,
      password_confirmation: samePassword,
      craft_type: required('Choose your craft.'),
      city: required('Enter your city.'),
      region: required('Enter your region.'),
      bio: required('Tell us a little about your work.'),
    },
  );

  if (sent) {
    return (
      <PageBody className="flex flex-col items-center text-center">
        <PageTitle intro="First, confirm your email with the link we just sent you. Then we check your workshop, as we do for every maker. Log in any time to see where your application stands.">
          Thank you, we have your application
        </PageTitle>
        <ButtonLink to="/">Back to Home</ButtonLink>
      </PageBody>
    );
  }

  return (
    <PageBody>
      <Crumbs trail={[{ label: 'Join as a maker' }]} />
      <PageTitle intro="Tell us who you are and what you make.">Join as a maker</PageTitle>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <form
          noValidate
          className="grid gap-5"
          onSubmit={form.submit(async (values) => {
            await register.mutateAsync({ ...values, phone: values.phone || null, role: 'artisan' });
            setSent(true);
            window.scrollTo(0, 0);
          })}
        >
          <h2 className="text-lg font-semibold">About you</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Full name" autoComplete="name" {...form.field('name')} />
            <Field label="Phone (optional)" type="tel" autoComplete="tel" maxLength={20} {...form.field('phone')} />
          </div>
          <Field label="Email" type="email" autoComplete="email" {...form.field('email')} />
          <PasswordFields password={form.field('password')} repeat={form.field('password_confirmation')} />
          <h2 className="mt-4 border-t border-line pt-7 text-lg font-semibold">About your craft</h2>
          <Select label="Craft" {...form.field('craft_type')}>
            <option value="">Choose your craft</option>
            {CRAFTS.map((craft) => (
              <option key={craft} value={craft.toLowerCase()}>{craft}</option>
            ))}
          </Select>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="City" autoComplete="address-level2" {...form.field('city')} />
            <Field label="Region" autoComplete="address-level1" {...form.field('region')} />
          </div>
          <TextArea
            label="Your story"
            maxLength={1000}
            hint={`How you learned, what you make, what makes it yours. Buyers read this on your page. ${1000 - form.values.bio.length} characters left.`}
            {...form.field('bio')}
          />
          {form.formError && <Notice tone="error">{form.formError}</Notice>}
          <Button type="submit" busy={form.busy} className="justify-self-start max-md:w-full">Send my application</Button>
        </form>
        <aside>
          <img src="/samples/portrait.jpg" alt="" className="aspect-[5/4] w-full object-cover" />
          <dl className="mt-7 grid gap-5">
            {REASONS.map((reason) => (
              <div key={reason.title}>
                <dt className="font-semibold">{reason.title}</dt>
                <dd className="mt-1 text-mute">{reason.text}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </PageBody>
  );
}
