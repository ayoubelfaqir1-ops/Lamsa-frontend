import type { ArtisanStatus } from '@/api/types';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/queries';
import { cx } from '@/lib/cx';
import { usePageTitle } from '@/lib/usePageTitle';

const STEPS = ['Application sent', 'We check your workshop', 'Your shop opens'];

const TEXT: Record<Exclude<ArtisanStatus, 'active'>, { title: string; text: string }> = {
  pending: {
    title: 'We’re checking your workshop',
    text: 'We do this for every maker, so buyers know each piece is really made by hand. Come back here to see when your workshop is approved.',
  },
  rejected: { title: 'We couldn’t approve your workshop', text: 'You can still buy, bid and save pieces with this account.' },
  suspended: { title: 'Your workshop is paused', text: 'Your shop and pieces are hidden from buyers for now.' },
};

/** What a maker sees until the workshop is approved. */
export function ApplicationStatus({ status }: { status: ArtisanStatus }) {
  usePageTitle('My application');
  const { refetch } = useAuth();
  if (status === 'active') return null;
  const { title, text } = TEXT[status];
  return (
    <div className="mx-auto max-w-2xl py-10 text-center lg:py-20">
      <h1 className="title-page">{title}</h1>
      <p className="reading mt-4 text-balance">{text}</p>
      {status === 'pending' && (
        <ol className="mt-10 grid gap-3 text-left md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step} aria-current={index === 1 ? 'step' : undefined} className={cx('border-t-4 pt-3', index < 2 ? 'border-ink' : 'border-line text-mute', index === 1 && 'font-semibold')}>
              {step}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {status === 'pending' && <Button onClick={() => refetch()}>Check again</Button>}
        <ButtonLink to="/shop" look="secondary">See the shop</ButtonLink>
      </div>
    </div>
  );
}
