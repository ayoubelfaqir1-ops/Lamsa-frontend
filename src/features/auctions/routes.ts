import type { RouteObject } from 'react-router';

export const auctionRoutes: RouteObject[] = [
  { path: 'auctions', lazy: async () => ({ Component: (await import('./AuctionsPage')).AuctionsPage }) },
  { path: 'auctions/:slug', lazy: async () => ({ Component: (await import('./AuctionPage')).AuctionPage }) },
];
