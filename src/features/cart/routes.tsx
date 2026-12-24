import type { RouteObject } from 'react-router';
import { RequireRole } from '@/features/auth/RequireRole';

export const cartRoutes: RouteObject[] = [
  { path: 'cart', lazy: async () => ({ Component: (await import('./CartPage')).CartPage }) },
  {
    path: 'checkout',
    element: <RequireRole />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/checkout/CheckoutPage')).CheckoutPage }) },
      { path: 'done', lazy: async () => ({ Component: (await import('@/features/checkout/OrderPlacedPage')).OrderPlacedPage }) },
    ],
  },
];
