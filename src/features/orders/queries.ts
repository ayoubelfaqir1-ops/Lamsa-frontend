import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Order, Page } from '@/api/types';

const key = ['me', 'orders'] as const;

export function useMyOrders(page: number) {
  return useQuery({
    queryKey: [...key, page],
    queryFn: ({ signal }) => api<Page<Order>>('/buyer/orders', { query: { page }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useCancelOrder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/buyer/orders/${id}/cancel`, { method: 'POST' }),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
}
