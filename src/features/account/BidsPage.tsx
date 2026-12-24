import { Link } from 'react-router';
import { ApiError } from '@/api/client';
import type { Auction, Bid } from '@/api/types';
import { ButtonLink } from '@/components/ui/Button';
import { Confirm } from '@/components/ui/Confirm';
import { Photo } from '@/components/ui/Photo';
import { Empty, LoadError, Loading, Notice, Tag } from '@/components/ui/Status';
import { Timer } from '@/components/ui/Timer';
import { useAuth } from '@/features/auth/queries';
import { formatDay, money } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { useNow } from '@/lib/useNow';
import { usePageTitle } from '@/lib/usePageTitle';
import { bidState, useMyBids, useWithdrawBid, type BidState } from './bids';

const STATES: Record<BidState, { label: string; tone: 'solid' | 'alert' | 'quiet' }> = {
  leading: { label: 'You’re leading', tone: 'solid' },
  outbid: { label: 'You’ve been outbid', tone: 'alert' },
  won: { label: 'You won', tone: 'solid' },
  ended: { label: 'Ended', tone: 'quiet' },
  cancelled: { label: 'Cancelled by the maker', tone: 'quiet' },
};

export function BidsPage() {
  usePageTitle('My bids');
  const { rows, isPending, error, refetch } = useMyBids();
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  if (rows.length === 0) {
    return <Empty action={<ButtonLink to="/auctions">See live auctions</ButtonLink>}>You have no bids yet.</Empty>;
  }
  return (
    <ul className="border-b border-line">
      {rows.map(({ bid, auction }) => (
        <li key={bid.id} className="border-t border-line py-6">
          {auction ? <BidRow bid={bid} auction={auction} /> : <p className="text-mute">Loading…</p>}
        </li>
      ))}
    </ul>
  );
}

function BidRow({ bid, auction }: { bid: Bid; auction: Auction }) {
  const { user } = useAuth();
  const now = useNow();
  const withdraw = useWithdrawBid();
  const state = bidState(auction, user?.id ?? 0, now);
  const live = state === 'leading' || state === 'outbid';

  return (
    <div className="flex gap-4 md:gap-5">
      <Photo src={productPhotos(auction.slug, auction.images)[0]} alt="" className="aspect-[4/5] w-[84px] shrink-0 self-start md:w-24" />
      <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-8 gap-y-4">
        <div>
          <Link to={`/auctions/${auction.slug}`} className="font-semibold underline-offset-4 hover:underline">{auction.name}</Link>
          <p className="text-[0.9375rem] text-mute">{auction.store.name}</p>
          <p className="mt-2 tabular-nums">Your bid <strong className="font-semibold">{money(bid.amount)}</strong></p>
          <p className="tabular-nums">{live ? 'Current bid' : 'Final price'} <strong className="font-semibold">{money(auction.current_price)}</strong></p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          <Tag tone={STATES[state].tone}>{STATES[state].label}</Tag>
          {live ? (
            <p className="text-[0.9375rem] text-clay">Ends in <Timer endsAt={auction.ends_at} /></p>
          ) : (
            <p className="text-[0.9375rem] text-mute">Ended {formatDay(auction.ends_at)}</p>
          )}
          {state === 'outbid' && <ButtonLink to={`/auctions/${auction.slug}`} size="sm">Raise my bid</ButtonLink>}
        </div>
        {live && (
          <div className="w-full">
            <Confirm label="Withdraw my bid" question={`Withdraw your bid of ${money(bid.amount)}?`} yes="Yes, withdraw it" busy={withdraw.isPending} onConfirm={() => withdraw.mutate(bid.id)} />
            {withdraw.error && <Notice tone="error">{withdraw.error instanceof ApiError ? withdraw.error.message : 'We couldn’t withdraw it. Try again.'}</Notice>}
          </div>
        )}
      </div>
    </div>
  );
}
