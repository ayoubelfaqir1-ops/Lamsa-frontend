import type { OrderStatus } from '@/api/types';

export const ORDER_STEPS: { status: OrderStatus; buyer: string; maker: string }[] = [
  { status: 'pending', buyer: 'Placed', maker: 'New' },
  { status: 'processing', buyer: 'Being prepared', maker: 'Being prepared' },
  { status: 'shipped', buyer: 'Shipped', maker: 'Shipped' },
  { status: 'delivered', buyer: 'Delivered', maker: 'Delivered' },
];

/** The only moves the API accepts. */
export const NEXT_STEP: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  pending: { to: 'processing', label: 'Confirm' },
  processing: { to: 'shipped', label: 'Mark as shipped' },
  shipped: { to: 'delivered', label: 'Mark as delivered' },
};

export const buyerCanCancel = (status: OrderStatus) => status === 'pending';
export const makerCanCancel = (status: OrderStatus) => status === 'pending' || status === 'processing';

export const paymentLabel = (method: string | null) => (method === 'card' ? 'Bank card' : 'Cash on delivery');
