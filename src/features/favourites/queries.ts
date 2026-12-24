import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Page, ProductDetail } from '@/api/types';
import { useAuth } from '@/features/auth/queries';

const key = ['me', 'favourites'] as const;

export function useFavourites() {
  const { isSignedIn } = useAuth();
  return useQuery({
    queryKey: key,
    queryFn: async ({ signal }) => {
      const pieces: ProductDetail[] = [];
      for (let page = 1; ; page += 1) {
        const answer = await api<Page<ProductDetail>>('/favorites', { query: { page }, signal });
        pieces.push(...answer.data);
        if (page >= answer.meta.last_page) return pieces;
      }
    },
    enabled: isSignedIn,
  });
}

/** The API switches the favourite on or off with the same call. */
export function useToggleFavourite() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<{ data: { favorited: boolean } }>(`/products/${id}/favorite`, { method: 'POST' }),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
}
