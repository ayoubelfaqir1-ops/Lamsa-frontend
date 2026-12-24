import { useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { ApiError } from '@/api/client';
import type { Auction } from '@/api/types';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Status';
import { useAuth } from '@/features/auth/queries';
import { cx } from '@/lib/cx';
import { formatMoment, money } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { lowestBid } from './lowestBid';
import { usePlaceBid } from './queries';

const STEPS = [20, 50, 100];

export function BidBox({ auction }: { auction: Auction }) {
  const { user, isSignedIn } = useAuth();
  const { pathname } = useLocation();
  const now = useNow();
  const bid = usePlaceBid(auction);
  const [amount, setAmount] = useState('');
  const [problem, setProblem] = useState('');

  const mine = user !== null && auction.highest_bid?.bidder.id === user.id;
  const over = auction.status !== 'scheduled' && new Date(auction.ends_at).getTime() <= now;
  const minimum = lowestBid(auction);

  if (auction.status === 'scheduled') {
    return <Notice>This auction opens {formatMoment(auction.starts_at)}. Bids start at {money(auction.starting_price)}.</Notice>;
  }
  if (auction.status === 'cancelled') return <Notice>The maker cancelled this auction.</Notice>;
  if (auction.status === 'ended' || over) {
    const won = user !== null && auction.winner?.id === user.id;
    return (
      <Notice>
        {won ? <strong>You won this piece for {money(auction.current_price)}.</strong> : 'This auction has ended.'}
      </Notice>
    );
  }
  if (!isSignedIn) {
    return (
      <div className="grid gap-3">
        <ButtonLink to={`/login?next=${encodeURIComponent(pathname)}`}>Log in to bid</ButtonLink>
        <p className="text-center text-[0.9375rem] text-mute">The next bid starts at {money(minimum)}.</p>
      </div>
    );
  }

  function send(event: FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value < minimum) {
      setProblem(`Bid at least ${money(minimum)}.`);
      return;
    }
    setProblem('');
    bid.mutate(value, { onSuccess: () => setAmount('') });
  }

  return (
    <form onSubmit={send} noValidate className="grid gap-4">
      <div className="grid grid-cols-3 gap-2.5">
        {STEPS.map((step) => {
          const value = String(Math.max(minimum, auction.current_price + step));
          return (
            <button
              key={step}
              type="button"
              aria-pressed={amount === value}
              onClick={() => {
                setAmount(value);
                setProblem('');
              }}
              className={cx('min-h-11 border font-semibold', amount === value ? 'border-ink bg-photo' : 'border-field')}
            >
              +{step} MAD
            </button>
          );
        })}
      </div>
      <Field
        label="Your bid in MAD"
        inputMode="decimal"
        autoComplete="off"
        value={amount}
        placeholder={String(minimum)}
        error={problem || (bid.error instanceof ApiError ? bid.error.message : undefined)}
        hint={`Bid at least ${money(minimum)}.`}
        onChange={(event) => setAmount(event.target.value.replace(',', '.').replace(/[^\d.]/g, ''))}
      />
      <Button type="submit" busy={bid.isPending}>Place bid</Button>
      {mine && <Notice>You’re leading with {money(auction.current_price)}.</Notice>}
    </form>
  );
}
