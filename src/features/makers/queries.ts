import { useQueries } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Product, Store } from '@/api/types';
import { useAllProducts } from '@/features/catalog/queries';

/** Makers with at least one piece online, taken from the catalogue: the API has no list of stores. */
export function storeSlugs(products: Product[]) {
  return [...new Set(products.map((product) => product.store.slug).filter(Boolean))].sort();
}

export function useMakers() {
  const catalogue = useAllProducts();
  const slugs = storeSlugs(catalogue.data ?? []);
  const stores = useQueries({
    queries: slugs.map((slug) => ({
      queryKey: ['store', slug],
      queryFn: async ({ signal }: { signal: AbortSignal }) => (await api<{ data: Store }>(`/stores/${slug}`, { signal })).data,
      staleTime: 5 * 60_000,
    })),
  });
  return {
    // A closed shop answers 404 and is left out.
    makers: stores.flatMap(({ data }) => (data ? [data] : [])),
    isPending: catalogue.isPending || stores.some((store) => store.isPending),
    error: catalogue.error,
    refetch: catalogue.refetch,
  };
}

/** "Pottery, Fes" */
export function craftAndCity(store: Store) {
  const craft = store.artisan?.craft_type;
  return [craft && craft.charAt(0).toUpperCase() + craft.slice(1), store.artisan?.city].filter(Boolean).join(', ');
}
