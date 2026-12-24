import { useState } from 'react';
import { ApiError } from '@/api/client';
import type { Order } from '@/api/types';
import { ButtonLink } from '@/components/ui/Button';
import { Confirm } from '@/components/ui/Confirm';
import { Pager } from '@/components/ui/Pager';
import { Empty, LoadError, Loading, Notice } from '@/components/ui/Status';
import { OrderedPhoto } from '@/features/catalog/PiecePhoto';
import { formatDay, money, plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';
import { OrderProgress } from './OrderProgress';
import { useCancelOrder, useMyOrders } from './queries';
import { ReviewForm } from './ReviewForm';
import { buyerCanCancel, paymentLabel } from './status';

export function OrdersPage() {
  usePageTitle('My orders');
  const [page, setPage] = useState(1);
  const { data, error, isPending, refetch } = useMyOrders(page);

  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  if (data.data.length === 0) {
    return <Empty action={<ButtonLink to="/shop">Shop all pieces</ButtonLink>}>You have no orders yet.</Empty>;
  }
  return (
    <>
      <div className="grid gap-6">
        {data.data.map((order) => <OrderCard key={order.id} order={order} />)}
      </div>
      <Pager meta={data.meta} onChange={setPage} />
    </>
  );
}

function OrderCard({ order }: { order: Order }) {
  const cancel = useCancelOrder();
  return (
    <article className="border border-line p-5 md:p-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-lg font-semibold">{order.artisan?.store_name}</h2>
        <p className="text-[0.9375rem] text-mute">Order {order.id}, {formatDay(order.created_at)}</p>
      </header>
      <ul className="my-5 grid gap-4">
        {order.items?.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-3.5">
            <OrderedPhoto productId={item.product_id} className="aspect-[4/5] w-16 shrink-0" />
            <div className="min-w-0 flex-1">
              <p>{item.product_name}</p>
              <p className="text-[0.9375rem] text-mute">{plural(item.quantity, 'piece')}</p>
            </div>
            <span className="tabular-nums">{money(item.subtotal)}</span>
            {order.status === 'delivered' && <div className="w-full pt-1"><ReviewForm item={item} /></div>}
          </li>
        ))}
      </ul>
      <OrderProgress status={order.status} />
      <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-4">
        <p>
          {paymentLabel(order.payment_method)}, <span className="font-semibold tabular-nums">{money(order.total_amount)}</span>
        </p>
        {buyerCanCancel(order.status) && (
          <Confirm label="Cancel this order" question="Cancel this order?" yes="Yes, cancel it" busy={cancel.isPending} onConfirm={() => cancel.mutate(order.id)} />
        )}
      </footer>
      {cancel.error && <div className="mt-3"><Notice tone="error">{cancel.error instanceof ApiError ? cancel.error.message : 'We couldn’t cancel it. Try again.'}</Notice></div>}
    </article>
  );
}
