import { createBrowserRouter } from 'react-router';
import { ErrorPage, NotFound } from '@/components/layout/ErrorPage';
import { RootLayout } from '@/components/layout/RootLayout';
import { accountRoutes } from '@/features/account/routes';
import { auctionRoutes } from '@/features/auctions/routes';
import { authRoutes } from '@/features/auth/routes';
import { cartRoutes } from '@/features/cart/routes';
import { catalogRoutes } from '@/features/catalog/routes';
import { makerRoutes } from '@/features/makers/routes';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      ...catalogRoutes,
      ...auctionRoutes,
      ...cartRoutes,
      ...accountRoutes,
      ...authRoutes,
      ...makerRoutes,
      { path: '*', element: <NotFound /> },
    ],
  },
]);
