import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Category } from '@/api/types';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async ({ signal }) => (await api<{ data: Category[] }>('/categories', { signal })).data,
    staleTime: 10 * 60_000,
  });
}
