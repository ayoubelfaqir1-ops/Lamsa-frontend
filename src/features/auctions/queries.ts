import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '@/api/client';
import type { Auction, Bid, Page } from '@/api/types';
import { useAuth } from '@/features/auth/queries';
import { connectEcho } from '@/lib/echo';

const auctionKey = (idOrSlug: string | number) => ['auction', String(idOrSlug)] as const;

interface Filters {
  status?: 'live' | 'scheduled' | 'ended';
  sort?: 'ending_soon' | 'price_asc' | 'price_desc' | 'bids_count';
  per_page?: number;
  page?: number;
}

/** Without a status, the API sends the live auctions and those coming up. */
export function useAuctions(filters: Filters = {}) {
  return useQuery({
    queryKey: ['auctions', filters],
    queryFn: ({ signal }) => api<Page<Auction>>('/auctions', { query: { ...filters }, signal }),
    refetchInterval: 30_000,
  });
}

export const auctionQuery = (idOrSlug: string | number) => ({
  queryKey: auctionKey(idOrSlug),
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await api<{ data: Auction }>(`/auctions/${encodeURIComponent(idOrSlug)}`, { signal })).data,
});

/** One auction, refreshed every few seconds while it takes bids. */
export function useAuction(slug: string) {
  return useQuery({
    ...auctionQuery(slug),
    staleTime: 0,
    refetchInterval: ({ state }) => {
      const auction = state.data;
      if (!auction) return false;
      if (auction.status === 'active') return 5000;
      return auction.status === 'scheduled' ? 30_000 : false;
    },
  });
}

/** Asks for the fresh price as soon as Reverb announces a bid. */
export function useLiveBids(auction: Auction | undefined) {
  const client = useQueryClient();
  const { isSignedIn } = useAuth();
  const id = auction?.id;
  const slug = auction?.slug;
  const live = auction?.status === 'active';

  useEffect(() => {
    if (!id || !slug || !live || !isSignedIn) return;
    const opening = connectEcho();
    if (!opening) return;
    let active = true;
    opening.then((echo) => {
      if (active) {
        echo.private(`auction.${id}`).listen('.BidPlaced', () => client.invalidateQueries({ queryKey: auctionKey(slug) }));
      }
    });
    return () => {
      active = false;
      opening.then((echo) => echo.leave(`auction.${id}`));
    };
  }, [client, id, slug, live, isSignedIn]);
}

export function usePlaceBid(auction: Auction) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => api<{ data: Bid }>(`/auctions/${auction.id}/bids`, { method: 'POST', body: { amount } }),
    onSettled: () => {
      client.invalidateQueries({ queryKey: auctionKey(auction.slug) });
      client.invalidateQueries({ queryKey: ['auctions'] });
      client.invalidateQueries({ queryKey: ['me', 'bids'] });
    },
  });
}
