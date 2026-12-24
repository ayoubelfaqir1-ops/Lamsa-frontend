import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, api } from '@/api/client';
import type { Auction, Order, OrderStatus, OwnProduct, Page, Store } from '@/api/types';

const keys = {
  store: ['me', 'studio', 'store'] as const,
  orders: ['me', 'studio', 'orders'] as const,
  products: ['me', 'studio', 'products'] as const,
  auctions: ['me', 'studio', 'auctions'] as const,
};

async function everyPage<T>(path: string, signal: AbortSignal) {
  const all: T[] = [];
  for (let page = 1; ; page += 1) {
    const answer = await api<Page<T>>(path, { query: { page }, signal });
    all.push(...answer.data);
    if (page >= Number(answer.meta.last_page)) return all;
  }
}

/** The maker's shop, or null when it hasn't been created yet. */
export function useMyStore(enabled = true) {
  return useQuery({
    queryKey: keys.store,
    queryFn: async ({ signal }) => {
      try {
        return (await api<{ data: Store }>('/artisan/store', { signal })).data;
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    enabled,
  });
}

/** The API pages orders and auctions by ten without filters, so the tabs and totals need them all. */
export function useWorkshopOrders() {
  return useQuery({
    queryKey: keys.orders,
    queryFn: ({ signal }) => everyPage<Order>('/artisan/orders', signal),
    refetchInterval: 60_000,
  });
}

export function useWorkshopAuctions() {
  return useQuery({
    queryKey: keys.auctions,
    queryFn: ({ signal }) => everyPage<Auction>('/artisan/auctions', signal),
    refetchInterval: 30_000,
  });
}

export function useWorkshopProducts() {
  return useQuery({
    queryKey: keys.products,
    queryFn: async ({ signal }) => (await api<{ products: OwnProduct[] }>('/artisan/products', { signal })).products,
  });
}

function useSave<T, R = unknown>(key: readonly string[], send: (input: T) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSettled: () => {
      client.invalidateQueries({ queryKey: key });
      // The public pages show the same shop, pieces and auctions.
      for (const name of ['products', 'product', 'store', 'auctions', 'auction']) client.invalidateQueries({ queryKey: [name] });
    },
  });
}

export const useMoveOrder = () =>
  useSave(keys.orders, ({ id, status }: { id: number; status: OrderStatus }) =>
    api(`/artisan/orders/${id}/status`, { method: 'PATCH', body: { status } }),
  );

export const useTogglePiece = () =>
  useSave(keys.products, (id: number) => api(`/artisan/products/${id}/toggle-publish`, { method: 'PATCH' }));

export const useDeletePiece = () =>
  useSave(keys.products, (id: number) => api(`/artisan/products/${id}`, { method: 'DELETE' }));

export const useSavePiece = () =>
  useSave(keys.products, ({ id, form }: { id?: number; form: FormData }) =>
    api(id ? `/artisan/products/${id}` : '/artisan/products', { method: id ? 'PUT' : 'POST', body: form }),
  );

/**
 * The API clears the description and unpublishes a piece when they are missing from an update,
 * so both go along with the new stock.
 */
export const useSetStock = () =>
  useSave(keys.products, ({ product, stock }: { product: OwnProduct; stock: number }) =>
    api(`/artisan/products/${product.id}`, {
      method: 'PUT',
      body: { stock, description: product.description, is_published: product.is_published },
    }),
  );

export interface AuctionBody {
  category_id: number;
  name: string;
  description: string | null;
  starting_price: number;
  reserve_price: number | null;
  starts_at: string;
  ends_at: string;
  images: string[];
}

export const useSaveAuction = () =>
  useSave(keys.auctions, ({ id, body }: { id?: number; body: AuctionBody }) =>
    api(id ? `/artisan/auctions/${id}` : '/artisan/auctions', { method: id ? 'PATCH' : 'POST', body }),
  );

export const useCancelAuction = () =>
  useSave(keys.auctions, (id: number) => api(`/artisan/auctions/${id}/cancel`, { method: 'DELETE' }));

export const useSaveStore = () =>
  useSave(keys.store, ({ exists, form }: { exists: boolean; form: FormData }) =>
    api(exists ? '/artisan/store/update' : '/artisan/store', { method: exists ? 'PUT' : 'POST', body: form }),
  );

export const useRemoveLogo = () => useSave(keys.store, () => api('/artisan/store/logo', { method: 'DELETE' }));
