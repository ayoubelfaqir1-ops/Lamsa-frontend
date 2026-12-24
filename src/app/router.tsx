import { createBrowserRouter } from 'react-router';
import { ErrorPage, NotFound } from '@/components/layout/ErrorPage';
import { RootLayout } from '@/components/layout/RootLayout';
import { authRoutes } from '@/features/auth/routes';
import { catalogRoutes } from '@/features/catalog/routes';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      ...catalogRoutes,
      ...authRoutes,
      { path: '*', element: <NotFound /> },
    ],
  },
]);
