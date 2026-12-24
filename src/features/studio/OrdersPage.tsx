import { useState } from 'react';
import { ApiError } from '@/api/client';
import type { Order, OrderStatus } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Confirm } from '@/components/ui/Confirm';
import { LoadError, Loading, Notice, Tag } from '@/components/ui/Status';
import { OrderedPhoto } from '@/features/catalog/PiecePhoto';
import { makerCanCancel, NEXT_STEP, ORDER_STEPS, paymentLabel } from '@/features/orders/status';
import { cx } from '@/lib/cx';
import { formatDay, money, plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';
import { useMoveOrder, useWorkshopOrders } from './queries';
import { StudioTitle } from './StudioTitle';

type Tab = OrderStatus | 'all';
const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  ...ORDER_STEPS.map((step) => ({ key: step.status, label: step.maker })),
  { key: 'cancelled', label: 'Cancelled' },
];
const TONES: Record<OrderStatus, 'alert' | 'quiet' | 'solid'> = { pending: 'alert', processing: 'quiet', shipped: 'quiet', delivered: 'solid', cancelled: 'quiet' };

export function OrdersPage() {
  usePageTitle('Orders');
  const [tab, setTab] = useState<Tab>('all');
  const { data, error, isPending, refetch } = useWorkshopOrders();
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  const shown = tab === 'all' ? data : data.filter((order) => order.status === tab);

  return (
    <>
      <StudioTitle title="Orders" intro="Confirm an order, prepare it, then mark it as shipped when it leaves your workshop." />
      <div role="group" aria-label="Show" className="mb-6 flex flex-wrap gap-2">
        {TABS.map(({ key, label }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={cx('min-h-11 border px-4 font-semibold', tab === key ? 'border-ink bg-ink text-white' : 'border-field')}>
            {label} {key === 'all' ? data.length : data.filter((order) => order.status === key).length}
          </button>
        ))}
      </div>
      <ul className="border-b border-line">
        {shown.map((order) => <OrderRow key={order.id} order={order} />)}
        {shown.length === 0 && <li className="border-t border-line py-8">No orders here.</li>}
      </ul>
    </>
  );
}

function OrderRow({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const move = useMoveOrder();
  const next = NEXT_STEP[order.status];
  const pieces = order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <li className="border-t border-line py-4">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 md:grid-cols-[auto_1.8fr_1fr_150px_180px]">
        {order.items?.[0] && <OrderedPhoto productId={order.items[0].product_id} className="aspect-[4/5] w-14" />}
        <div className="min-w-0">
          <p className="font-medium">{order.items?.map((item) => item.product_name).join(', ')}</p>
          <p className="text-[0.9375rem] text-mute">Order {order.id}, {formatDay(order.created_at)}, {plural(pieces, 'piece')}</p>
        </div>
        <div className="flex items-center gap-4 max-md:col-span-2 md:block">
          <p className="font-semibold tabular-nums">{money(order.total_amount)}</p>
          <button type="button" className="link-caps py-1.5" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide details' : 'See details'}</button>
        </div>
        <div className="max-md:col-span-2"><Tag tone={TONES[order.status]}>{ORDER_STEPS.find((step) => step.status === order.status)?.maker ?? 'Cancelled'}</Tag></div>
        <div className="max-md:col-span-2">
          {next && <Button size="sm" className="w-full" busy={move.isPending} onClick={() => move.mutate({ id: order.id, status: next.to })}>{next.label}</Button>}
        </div>
      </div>
      {move.error && <div className="mt-3"><Notice tone="error">{move.error instanceof ApiError ? move.error.message : 'We couldn’t change this order. Try again.'}</Notice></div>}
      {open && (
        <div className="mt-4 grid gap-5 bg-photo p-5 md:grid-cols-2">
          <div>
            <h3 className="font-semibold">Send to</h3>
            <p className="mt-1">{order.shipping_address}</p>
            <h3 className="mt-4 font-semibold">Payment</h3>
            <p className="mt-1">{paymentLabel(order.payment_method)}</p>
          </div>
          <div>
            <h3 className="font-semibold">Pieces</h3>
            <ul className="mt-1">
              {order.items?.map((item) => <li key={item.id} className="flex justify-between gap-4"><span>{item.quantity} × {item.product_name}</span><span className="tabular-nums">{money(item.subtotal)}</span></li>)}
            </ul>
            {order.notes && <><h3 className="mt-4 font-semibold">Note from the buyer</h3><p className="mt-1">{order.notes}</p></>}
          </div>
          {makerCanCancel(order.status) && (
            <div className="md:col-span-2">
              <Confirm label="Cancel this order" question={`Cancel order ${order.id}?`} yes="Yes, cancel it" busy={move.isPending} onConfirm={() => move.mutate({ id: order.id, status: 'cancelled' })} />
            </div>
          )}
        </div>
      )}
    </li>
  );
}
