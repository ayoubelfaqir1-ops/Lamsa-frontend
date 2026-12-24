import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { PageContent, PageLink } from '@/api/types';

/** Pages an admin has published: terms, privacy, questions. */
export function usePages() {
  return useQuery({
    queryKey: ['pages'],
    queryFn: async ({ signal }) => (await api<{ data: PageLink[] }>('/pages', { signal })).data,
    staleTime: 60 * 60_000,
  });
}

export function usePage(slug: string) {
  return useQuery({
    queryKey: ['page', slug],
    queryFn: async ({ signal }) => (await api<{ data: PageContent }>(`/pages/${encodeURIComponent(slug)}`, { signal })).data,
  });
}
