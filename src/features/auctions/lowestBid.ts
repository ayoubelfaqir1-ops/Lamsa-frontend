import type { Auction } from '@/api/types';

/** The first bid may equal the starting price. After that, the API says how far above to go. */
export function lowestBid(auction: Pick<Auction, 'bids_count' | 'starting_price' | 'minimum_next_bid'>) {
  return auction.bids_count === 0 ? auction.starting_price : auction.minimum_next_bid;
}
