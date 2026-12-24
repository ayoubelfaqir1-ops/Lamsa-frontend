import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/client';
import { session } from '@/lib/session';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
  },
});

// Orders, bids and details of one person must never show for the next one.
session.subscribe(() => {
  if (!session.get()) queryClient.removeQueries({ queryKey: ['me'] });
});
