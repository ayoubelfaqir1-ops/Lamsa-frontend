import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Category, Page, Product, ProductDetail, Review, Store } from '@/api/types';

export interface ProductFilters {
  q?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  sort?: string;
  page?: number;
  per_page?: number;
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async ({ signal }) => (await api<{ data: Category[] }>('/categories', { signal })).data,
    staleTime: 10 * 60_000,
  });
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: ({ signal }) => api<Page<Product>>('/products', { query: { ...filters }, signal }),
    placeholderData: keepPreviousData,
  });
}

/**
 * Every published piece. The API can't filter pieces by maker or list the makers,
 * so the maker pages and order photos are worked out from the whole catalogue.
 */
export function useAllProducts() {
  return useQuery({
    queryKey: ['products', 'all'],
    queryFn: async ({ signal }) => {
      const first = await api<Page<Product>>('/products', { query: { per_page: 50 }, signal });
      const rest = await Promise.all(
        Array.from({ length: first.meta.last_page - 1 }, (_, index) =>
          api<Page<Product>>('/products', { query: { per_page: 50, page: index + 2 }, signal }),
        ),
      );
      return [first, ...rest].flatMap((page) => page.data);
    },
    staleTime: 5 * 60_000,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async ({ signal }) =>
      (await api<{ data: ProductDetail }>(`/products/${encodeURIComponent(slug)}`, { signal })).data,
    enabled: slug !== '',
  });
}

export function useReviews(slug: string) {
  return useInfiniteQuery({
    queryKey: ['reviews', slug],
    queryFn: ({ signal, pageParam }) =>
      api<Page<Review>>(`/products/${encodeURIComponent(slug)}/reviews`, { query: { page: pageParam }, signal }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.current_page < meta.last_page ? meta.current_page + 1 : undefined),
  });
}

export function useSendReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ product, ...body }: { product: number; rating: number; comment: string | null }) =>
      api<{ data: Review }>(`/products/${product}/reviews`, { method: 'POST', body }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['reviews'] });
      client.invalidateQueries({ queryKey: ['product'] });
    },
  });
}

export function useStore(slug: string | undefined) {
  return useQuery({
    queryKey: ['store', slug],
    queryFn: async ({ signal }) => (await api<{ data: Store }>(`/stores/${encodeURIComponent(slug!)}`, { signal })).data,
    enabled: Boolean(slug),
    staleTime: 5 * 60_000,
  });
}
