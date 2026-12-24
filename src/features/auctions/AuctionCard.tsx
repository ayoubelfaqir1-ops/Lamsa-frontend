import { Link } from 'react-router';
import type { Auction } from '@/api/types';
import { Photo } from '@/components/ui/Photo';
import { Timer } from '@/components/ui/Timer';
import { formatMoment, money, plural } from '@/lib/format';
import { productPhotos } from '@/lib/images';

export function AuctionCard({ auction }: { auction: Auction }) {
  return (
    <article className="min-w-0">
      <Link to={`/auctions/${auction.slug}`} className="group block">
        <Photo src={productPhotos(auction.slug, auction.images)[0]} alt={auction.name} className="aspect-[4/5] w-full" />
        <h3 className="mt-3.5 font-medium underline-offset-4 group-hover:underline">{auction.name}</h3>
        <p className="mt-0.5 text-[0.9375rem] text-mute">{auction.store.name}</p>
        <p className="mt-1.5 tabular-nums">
          {auction.bids_count === 0 && <span className="text-mute">From </span>}
          <span className="font-semibold">{money(auction.current_price)}</span>
          {auction.bids_count > 0 && <span className="text-mute"> · {plural(auction.bids_count, 'bid')}</span>}
        </p>
        <p className="mt-0.5 text-[0.9375rem]">
          {auction.status === 'active' && <span className="text-clay">Ends in <Timer endsAt={auction.ends_at} /></span>}
          {auction.status === 'scheduled' && <span className="text-mute">Starts {formatMoment(auction.starts_at)}</span>}
          {(auction.status === 'ended' || auction.status === 'cancelled') && <span className="text-mute">Ended</span>}
        </p>
      </Link>
    </article>
  );
}
