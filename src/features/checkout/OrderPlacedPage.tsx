import { Navigate, useLocation } from 'react-router';
import type { Order } from '@/api/types';
import { ButtonLink } from '@/components/ui/Button';
import { PageBody, PageTitle, Points, Section } from '@/components/ui/Section';
import { OrderedPhoto } from '@/features/catalog/PiecePhoto';
import { money, plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';

export function OrderPlacedPage() {
  usePageTitle('Order placed');
  const orders = (useLocation().state as { orders?: Order[] } | null)?.orders;
  if (!orders?.length) return <Navigate to="/account" replace />;
  const cash = orders[0].payment_method !== 'card';

  return (
    <>
      <PageBody>
        <PageTitle
          intro={`You can follow ${orders.length === 1 ? 'your order' : `your ${orders.length} orders`} in your account.${cash ? ' You pay cash when each parcel arrives.' : ''}`}
        >
          Thank you, your order is placed
        </PageTitle>
        <div className="mx-auto grid max-w-3xl gap-5">
          {orders.map((order) => (
            <section key={order.id} className="border border-line p-5 md:p-6">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-semibold">{order.artisan?.store_name}</h2>
                <span className="text-mute">Order {order.id}</span>
              </div>
              <ul>
                {order.items?.map((item) => (
                  <li key={item.id} className="mt-4 flex items-center gap-3.5">
                    <OrderedPhoto productId={item.product_id} className="aspect-[4/5] w-14 shrink-0" />
                    <span className="flex-1">
                      {item.product_name}
                      <span className="block text-[0.9375rem] text-mute">{plural(item.quantity, 'piece')}</span>
                    </span>
                    <span className="tabular-nums">{money(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex justify-between border-t border-line pt-4 font-semibold">
                Total <span className="tabular-nums">{money(order.total_amount)}</span>
              </p>
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/account">See my orders</ButtonLink>
          <ButtonLink to="/shop" look="secondary">Keep shopping</ButtonLink>
        </div>
      </PageBody>
      <Section title="What happens next">
        <Points
          items={[
            { title: 'The workshops confirm', text: 'Each maker accepts your order and starts preparing it. Until then, you can still cancel.' },
            { title: 'They send your parcels', text: 'You see “Shipped” in your orders as soon as a parcel leaves the workshop.' },
            { title: 'You receive your pieces', text: 'Unpack, enjoy, and leave a review to help the next buyer.' },
          ]}
        />
      </Section>
    </>
  );
}
