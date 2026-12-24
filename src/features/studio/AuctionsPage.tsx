import type { ReactNode } from 'react';
import { ApiError } from '@/api/client';
import type { Auction } from '@/api/types';
import { ButtonLink } from '@/components/ui/Button';
import { Confirm } from '@/components/ui/Confirm';
import { Photo } from '@/components/ui/Photo';
import { LoadError, Loading, Notice, Tag } from '@/components/ui/Status';
import { Timer } from '@/components/ui/Timer';
import { formatDay, formatMoment, money, plural } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { useCancelAuction, useWorkshopAuctions } from './queries';
import { StudioTitle } from './StudioTitle';

export function AuctionsPage() {
  usePageTitle('Auctions');
  const { data, error, isPending, refetch } = useWorkshopAuctions();
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  const of = (...states: Auction['status'][]) => data.filter((auction) => states.includes(auction.status));
  return (
    <>
      <StudioTitle title="Auctions" action={<ButtonLink to="/studio/auctions/new">Create an auction</ButtonLink>} />
      <Group title="Live now" empty="No live auctions." auctions={of('active')} />
      <Group title="Coming up" empty="Nothing planned. Create an auction to start one." auctions={of('scheduled')} />
      <Group title="Ended" empty="Your finished auctions show here." auctions={of('ended', 'cancelled')} />
    </>
  );
}

function Group({ title, empty, auctions }: { title: string; empty: string; auctions: Auction[] }) {
  return (
    <section className="mb-10">
      <h2 className="mb-2.5 text-lg font-semibold">{title}</h2>
      <ul className="border-b border-line">
        {auctions.map((auction) => <Row key={auction.id} auction={auction} />)}
        {auctions.length === 0 && <li className="border-t border-line py-5 text-mute">{empty}</li>}
      </ul>
    </section>
  );
}

function when(auction: Auction): ReactNode {
  if (auction.status === 'active') return <>Ends in <Timer endsAt={auction.ends_at} /></>;
  if (auction.status === 'scheduled') return `${formatMoment(auction.starts_at)} to ${formatMoment(auction.ends_at)}`;
  if (auction.status === 'cancelled') return 'You cancelled it';
  return `Ended ${formatDay(auction.ends_at)}${auction.winner?.name ? `, won by ${auction.winner.name}` : ''}`;
}

function Row({ auction }: { auction: Auction }) {
  const cancel = useCancelAuction();
  const open = auction.status === 'active' || auction.status === 'scheduled';
  const editable = auction.status === 'scheduled' && auction.bids_count === 0;
  return (
    <li className="border-t border-line py-4">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 md:grid-cols-[auto_2fr_1fr_auto]">
        <Photo src={productPhotos(auction.slug, auction.images)[0]} alt="" className="aspect-[4/5] w-16" />
        <div>
          <p className="font-semibold">{auction.name}</p>
          <p className="mt-0.5 text-mute">{when(auction)}</p>
        </div>
        <div className="max-md:col-span-2">
          <p className="text-[0.9375rem] text-mute">{auction.bids_count === 0 ? 'Starts at' : auction.status === 'ended' ? 'Highest bid' : 'Current bid'}</p>
          <p className="font-semibold tabular-nums">{money(auction.current_price)}{auction.bids_count > 0 && `, ${plural(auction.bids_count, 'bid')}`}</p>
        </div>
        <div className="flex flex-wrap gap-2 max-md:col-span-2 md:justify-end">
          {auction.status === 'active' && <ButtonLink size="sm" look="secondary" to={`/auctions/${auction.slug}`}>See the auction</ButtonLink>}
          {editable && <ButtonLink size="sm" look="secondary" to={`/studio/auctions/${auction.id}`}>Edit</ButtonLink>}
          {auction.status === 'ended' && (auction.winner ? <Tag tone="solid">Sold</Tag> : <Tag>{auction.bids_count > 0 ? 'Reserve not met' : 'No bids'}</Tag>)}
          {auction.status === 'cancelled' && <Tag>Cancelled</Tag>}
        </div>
      </div>
      {open && (
        <div className="mt-2">
          <Confirm label="Cancel this auction" question={`Cancel the auction for ${auction.name}?${auction.bids_count > 0 ? ` It already has ${plural(auction.bids_count, 'bid')}.` : ''}`} yes="Yes, cancel it" busy={cancel.isPending} onConfirm={() => cancel.mutate(auction.id)} />
        </div>
      )}
      {cancel.error && <Notice tone="error">{cancel.error instanceof ApiError ? cancel.error.message : 'We couldn’t cancel it. Try again.'}</Notice>}
    </li>
  );
}
