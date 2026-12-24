import type { RouteObject } from 'react-router';
import { RequireRole } from '@/features/auth/RequireRole';

export const accountRoutes: RouteObject[] = [
  {
    path: 'account',
    element: <RequireRole />,
    children: [
      {
        lazy: async () => ({ Component: (await import('./AccountLayout')).AccountLayout }),
        children: [
          { index: true, lazy: async () => ({ Component: (await import('@/features/orders/OrdersPage')).OrdersPage }) },
          { path: 'bids', lazy: async () => ({ Component: (await import('./BidsPage')).BidsPage }) },
          { path: 'favourites', lazy: async () => ({ Component: (await import('./FavouritesPage')).FavouritesPage }) },
          { path: 'details', lazy: async () => ({ Component: (await import('./DetailsPage')).DetailsPage }) },
        ],
      },
    ],
  },
];
