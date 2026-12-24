import { createBrowserRouter } from 'react-router';
import { ErrorPage, NotFound } from '@/components/layout/ErrorPage';
import { RootLayout } from '@/components/layout/RootLayout';
import { auctionRoutes } from '@/features/auctions/routes';
import { authRoutes } from '@/features/auth/routes';
import { cartRoutes } from '@/features/cart/routes';
import { catalogRoutes } from '@/features/catalog/routes';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      ...catalogRoutes,
      ...auctionRoutes,
      ...cartRoutes,
      ...authRoutes,
      { path: '*', element: <NotFound /> },
    ],
  },
]);
