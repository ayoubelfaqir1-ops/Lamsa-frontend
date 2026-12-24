import type { RouteObject } from 'react-router';
import { RequireRole } from '@/features/auth/RequireRole';

const pieceForm = async () => ({ Component: (await import('./PieceFormPage')).PieceFormPage });
const auctionForm = async () => ({ Component: (await import('./AuctionFormPage')).AuctionFormPage });

export const studioRoutes: RouteObject[] = [
  {
    path: 'studio',
    element: <RequireRole role="artisan" />,
    children: [
      {
        lazy: async () => ({ Component: (await import('./StudioLayout')).StudioLayout }),
        children: [
          { index: true, lazy: async () => ({ Component: (await import('./OverviewPage')).OverviewPage }) },
          { path: 'orders', lazy: async () => ({ Component: (await import('./OrdersPage')).OrdersPage }) },
          { path: 'pieces', lazy: async () => ({ Component: (await import('./PiecesPage')).PiecesPage }) },
          { path: 'pieces/new', lazy: pieceForm },
          { path: 'pieces/:id', lazy: pieceForm },
          { path: 'auctions', lazy: async () => ({ Component: (await import('./AuctionsPage')).AuctionsPage }) },
          { path: 'auctions/new', lazy: auctionForm },
          { path: 'auctions/:id', lazy: auctionForm },
          { path: 'shop', lazy: async () => ({ Component: (await import('./ShopPage')).ShopPage }) },
        ],
      },
    ],
  },
];
