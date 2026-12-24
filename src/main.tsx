import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { queryClient } from '@/app/queryClient';
import { config } from '@/lib/config';
import '@/styles/index.css';

async function start() {
  // Practice data in the browser, only with `npm run dev:mock`.
  if (import.meta.env.DEV && config.mockApi) {
    const { worker } = await import('@/mocks/browser');
    await worker.start({ onUnhandledFrame: 'bypass' });
  }
  // The router asks for its first page as soon as it is created, so it comes after the practice API.
  const { router } = await import('@/app/router');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  );
}

void start();
