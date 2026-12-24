import type { Order } from '@/api/types';

export interface Month {
  label: string;
  name: string;
  total: number;
  orders: number;
}

/** Sales of the last six months, this month included. Cancelled orders don't count. */
export function salesByMonth(orders: Pick<Order, 'status' | 'created_at' | 'total_amount'>[], today = new Date()): Month[] {
  return Array.from({ length: 6 }, (_, index) => {
    const start = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
    const end = new Date(today.getFullYear(), today.getMonth() - 4 + index, 1);
    const inMonth = orders.filter((order) => {
      const placed = order.created_at ? new Date(order.created_at) : null;
      return placed && order.status !== 'cancelled' && placed >= start && placed < end;
    });
    return {
      label: start.toLocaleDateString('en-GB', { month: 'short' }),
      name: start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      total: inMonth.reduce((sum, order) => sum + order.total_amount, 0),
      orders: inMonth.length,
    };
  });
}
