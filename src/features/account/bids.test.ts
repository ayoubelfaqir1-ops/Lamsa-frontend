import { describe, expect, it } from 'vitest';
import type { Auction, Bid } from '@/api/types';
import { lowestBid } from '@/features/auctions/lowestBid';
import { bestBids, bidState } from './bids';

const now = Date.parse('2026-12-24T12:00:00Z');
const auction = (changes: object) =>
  ({ status: 'active', ends_at: '2026-12-25T12:00:00Z', winner: null, highest_bid: { bidder: { id: 7 } }, ...changes }) as unknown as Auction;

it('keeps only the best bid of each auction', () => {
  const bids = [{ id: 1, auction_id: 1, amount: 100 }, { id: 2, auction_id: 1, amount: 150 }, { id: 3, auction_id: 2, amount: 80 }] as Bid[];
  expect(bestBids(bids).map((bid) => bid.id)).toEqual([2, 3]);
});

describe('bidState', () => {
  it.each([
    ['leading', auction({}), 7],
    ['outbid', auction({}), 8],
    ['ended', auction({ ends_at: '2026-12-24T11:00:00Z' }), 7],
    ['won', auction({ status: 'ended', winner: { id: 7 } }), 7],
    ['ended', auction({ status: 'ended', winner: { id: 8 } }), 7],
    ['cancelled', auction({ status: 'cancelled' }), 7],
  ])('is %s', (state, item, userId) => expect(bidState(item, userId, now)).toBe(state));
});

it('lets the first bid start at the starting price', () => {
  expect(lowestBid({ bids_count: 0, starting_price: 200, minimum_next_bid: 210 })).toBe(200);
  expect(lowestBid({ bids_count: 2, starting_price: 200, minimum_next_bid: 330 })).toBe(330);
});
