import type { RouteObject } from 'react-router';

export const catalogRoutes: RouteObject[] = [
  { index: true, handle: { overHero: true }, lazy: async () => ({ Component: (await import('@/features/home/HomePage')).HomePage }) },
  { path: 'shop', lazy: async () => ({ Component: (await import('./ShopPage')).ShopPage }) },
  { path: 'pieces/:slug', lazy: async () => ({ Component: (await import('./ProductPage')).ProductPage }) },
];
