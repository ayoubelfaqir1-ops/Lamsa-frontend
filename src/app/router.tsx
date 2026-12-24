import { createBrowserRouter } from 'react-router';
import { ErrorPage, NotFound } from '@/components/layout/ErrorPage';
import { RootLayout } from '@/components/layout/RootLayout';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [{ path: '*', element: <NotFound /> }],
  },
]);
