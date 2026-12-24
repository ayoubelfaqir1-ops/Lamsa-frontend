import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Auction, Bid, Page } from '@/api/types';
import { auctionQuery } from '@/features/auctions/queries';

const key = ['me', 'bids'] as const;

/** Keeps the highest bid per auction, most recent auction first. */
export function bestBids(bids: Bid[]) {
  const best = new Map<number, Bid>();
  for (const bid of bids) {
    const known = best.get(bid.auction_id);
    if (!known || bid.amount > known.amount) best.set(bid.auction_id, bid);
  }
  return [...best.values()];
}

/** The API sends bids without their auction, so each auction is asked for by its ID. */
export function useMyBids() {
  const bids = useQuery({
    queryKey: key,
    queryFn: async ({ signal }) => {
      const all: Bid[] = [];
      for (let page = 1; ; page += 1) {
        const answer = await api<Page<Bid>>('/buyer/bids', { query: { page }, signal });
        all.push(...answer.data);
        if (page >= answer.meta.last_page) return bestBids(all);
      }
    },
  });
  const mine = bids.data ?? [];
  const auctions = useQueries({
    queries: mine.map((bid) => ({ ...auctionQuery(bid.auction_id), staleTime: 5000, refetchInterval: 15_000 })),
  });
  return {
    rows: mine.map((bid, index) => ({ bid, auction: auctions[index].data })),
    isPending: bids.isPending,
    error: bids.error,
    refetch: bids.refetch,
  };
}

export type BidState = 'leading' | 'outbid' | 'won' | 'ended' | 'cancelled';

export function bidState(auction: Auction, userId: number, now: number): BidState {
  if (auction.status === 'cancelled') return 'cancelled';
  if (auction.status === 'ended') return auction.winner?.id === userId ? 'won' : 'ended';
  if (new Date(auction.ends_at).getTime() <= now) return 'ended';
  return auction.highest_bid?.bidder.id === userId ? 'leading' : 'outbid';
}

export function useWithdrawBid() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/buyer/bids/${id}`, { method: 'DELETE' }),
    onSettled: () => {
      client.invalidateQueries({ queryKey: key });
      client.invalidateQueries({ queryKey: ['auction'] });
      client.invalidateQueries({ queryKey: ['auctions'] });
    },
  });
}
