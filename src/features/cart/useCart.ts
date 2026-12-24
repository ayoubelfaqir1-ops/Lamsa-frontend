import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';
import { api } from '@/api/client';
import type { Cart, CartItem } from '@/api/types';
import { useAuth } from '@/features/auth/queries';
import { guestCart, type CartLine } from './guestCart';

export const cartKey = ['me', 'cart'] as const;

const toLine = (item: CartItem): CartLine => ({
  productId: item.product_id,
  slug: item.product_slug ?? '',
  name: item.product_name ?? 'This piece is no longer sold',
  price: Number(item.unit_price),
  quantity: item.quantity,
  stock: item.stock_available ?? 0,
  store: { id: item.store?.id ?? 0, name: item.store?.name ?? 'Lamsa' },
  available: item.is_available,
});

/** One cart for the whole app: in the browser for visitors, in the API once signed in. */
export function useCart() {
  const { isSignedIn } = useAuth();
  const guest = useSyncExternalStore(guestCart.subscribe, guestCart.get);
  const remote = useQuery({
    queryKey: cartKey,
    queryFn: async ({ signal }) => (await api<{ data: Cart }>('/cart', { signal })).data.items.map(toLine),
    enabled: isSignedIn,
  });
  const lines = isSignedIn ? (remote.data ?? []) : guest;
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    isLoading: isSignedIn && remote.isPending,
    error: isSignedIn ? remote.error : null,
    refetch: remote.refetch,
  };
}

type Change =
  | { type: 'add'; line: CartLine }
  | { type: 'quantity'; productId: number; quantity: number }
  | { type: 'remove'; productId: number };

export function useChangeCart() {
  const { isSignedIn } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (change: Change) => {
      if (!isSignedIn) {
        if (change.type === 'add') guestCart.add(change.line);
        else if (change.type === 'quantity') guestCart.setQuantity(change.productId, change.quantity);
        else guestCart.remove(change.productId);
        return;
      }
      const path = `/cart/items/${change.type === 'add' ? change.line.productId : change.productId}`;
      if (change.type === 'add') await api(path, { method: 'POST', body: { quantity: change.line.quantity } });
      else if (change.type === 'quantity') await api(path, { method: 'PATCH', body: { quantity: change.quantity } });
      else await api(path, { method: 'DELETE' });
    },
    onSettled: () => (isSignedIn ? client.invalidateQueries({ queryKey: cartKey }) : undefined),
  });
}

/** After log in, moves the visitor's cart into the account. Mounted once, in the page shell. */
export function useGuestCartSync() {
  const { user } = useAuth();
  const client = useQueryClient();
  const userId = user?.id;
  useEffect(() => {
    const lines = guestCart.get();
    if (!userId || lines.length === 0) return;
    // Empty it first, so the same pieces can't be sent twice.
    guestCart.clear();
    api('/cart/sync', {
      method: 'POST',
      body: { items: lines.map((line) => ({ product_id: line.productId, quantity: line.quantity })) },
    })
      .catch(() => lines.forEach(guestCart.add))
      .finally(() => client.invalidateQueries({ queryKey: cartKey }));
  }, [client, userId]);
}
