import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { Photo } from '@/components/ui/Photo';
import { LoadError, Loading } from '@/components/ui/Status';
import { Timer } from '@/components/ui/Timer';
import { useAuth } from '@/features/auth/queries';
import { ORDER_STEPS } from '@/features/orders/status';
import { cx } from '@/lib/cx';
import { formatDay, money, plural } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { useMyStore, useWorkshopAuctions, useWorkshopOrders, useWorkshopProducts } from './queries';
import { salesByMonth, type Month } from './sales';
import { StudioTitle } from './StudioTitle';

const LOW_STOCK = 2;

export function OverviewPage() {
  usePageTitle('My workshop');
  const { user } = useAuth();
  const { data: store } = useMyStore();
  const orders = useWorkshopOrders();
  const products = useWorkshopProducts();
  const auctions = useWorkshopAuctions();

  const error = orders.error ?? products.error;
  if (error) return <LoadError error={error} retry={() => { orders.refetch(); products.refetch(); }} />;
  if (!orders.data || !products.data) return <Loading />;

  const fresh = orders.data.filter((order) => order.status === 'pending').length;
  const toSend = orders.data.filter((order) => order.status === 'processing').length;
  const low = products.data.filter((product) => product.is_published && product.status === 'active' && product.stock <= LOW_STOCK);
  const live = (auctions.data ?? []).filter((auction) => auction.status === 'active').sort((a, b) => a.ends_at.localeCompare(b.ends_at));
  const best = products.data.filter((product) => Number(product.total_units_sold ?? 0) > 0)
    .sort((a, b) => Number(b.total_units_sold) - Number(a.total_units_sold)).slice(0, 3);
  const nothing = fresh + toSend + low.length + live.length === 0;

  return (
    <>
      <StudioTitle title={`Hello, ${user?.name.split(' ')[0] ?? ''}`} intro={store?.name} action={<ButtonLink to="/studio/pieces/new">Add a piece</ButtonLink>} />
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <Block title="To do">
          <ul className="border-b border-line">
            {fresh > 0 && <Todo title={`${plural(fresh, 'new order')} to confirm`} to="/studio/orders" action="See orders" />}
            {toSend > 0 && <Todo title={`${plural(toSend, 'order')} to send`} to="/studio/orders" action="See orders" />}
            {live.slice(0, 2).map((auction) => (
              <Todo key={auction.id} title={auction.name} photo={productPhotos(auction.slug, auction.images)[0]} to={`/auctions/${auction.slug}`} action="See auction"
                text={<>{money(auction.current_price)}, {plural(auction.bids_count, 'bid')}. <Timer endsAt={auction.ends_at} /> left</>} />
            ))}
            {low.slice(0, 3).map((product) => (
              <Todo key={product.id} title={product.stock === 0 ? `${product.name} is sold out` : `Only ${product.stock} left: ${product.name}`} photo={productPhotos(product.slug, product.images)[0]} text="Update the stock if you made more" to="/studio/pieces" action="See pieces" />
            ))}
            {nothing && <li className="border-t border-line py-5 text-mute">Nothing to do right now.</li>}
          </ul>
        </Block>
        <Block title="Sales"><SalesChart months={salesByMonth(orders.data)} /></Block>
        <Block title="Latest orders" link={{ to: '/studio/orders', label: 'See all orders' }}>
          <ul className="border-b border-line">
            {orders.data.slice(0, 5).map((order) => (
              <li key={order.id} className="flex justify-between gap-4 border-t border-line py-3.5">
                <span className="min-w-0">
                  {order.items?.map((item) => item.product_name).join(', ')}
                  <span className="block text-[0.9375rem] text-mute">Order {order.id}, {formatDay(order.created_at)}</span>
                </span>
                <span className="text-right whitespace-nowrap">
                  <span className="font-semibold tabular-nums">{money(order.total_amount)}</span>
                  <span className="block text-[0.9375rem] text-mute">{ORDER_STEPS.find((step) => step.status === order.status)?.maker ?? 'Cancelled'}</span>
                </span>
              </li>
            ))}
            {orders.data.length === 0 && <li className="border-t border-line py-5 text-mute">No orders yet.</li>}
          </ul>
        </Block>
        <Block title="Best sellers">
          <ul className="border-b border-line">
            {best.map((product) => (
              <li key={product.id} className="flex items-center gap-4 border-t border-line py-3">
                <Photo src={productPhotos(product.slug, product.images)[0]} alt="" className="aspect-[4/5] w-12" />
                <span className="flex-1">{product.name}</span>
                <span className="text-mute">{Number(product.total_units_sold)} sold</span>
              </li>
            ))}
            {best.length === 0 && <li className="border-t border-line py-5 text-mute">Pieces show here once an order is delivered.</li>}
          </ul>
        </Block>
      </div>
    </>
  );
}

function Block({ title, link, children }: { title: string; link?: { to: string; label: string }; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <div className="mb-2.5 flex min-h-9 items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {link && <Link to={link.to} className="link-caps py-2">{link.label}</Link>}
      </div>
      {children}
    </section>
  );
}

function Todo({ title, text, photo, to, action }: { title: string; text?: ReactNode; photo?: string; to: string; action: string }) {
  return (
    <li className="flex items-center gap-4 border-t border-line py-3.5">
      {photo && <Photo src={photo} alt="" className="aspect-[4/5] w-14 shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {text && <p className="mt-0.5 text-[0.9375rem] text-mute">{text}</p>}
      </div>
      <Link to={to} className="link-caps shrink-0 py-2.5">{action}</Link>
    </li>
  );
}

/** One colour: this chart shows a single amount over time. Point, focus or tap a month to read it. */
function SalesChart({ months }: { months: Month[] }) {
  const [index, setIndex] = useState(months.length - 1);
  const highest = Math.max(...months.map((month) => month.total), 1);
  const month = months[index];
  return (
    <>
      <p aria-live="polite" className="text-[1.75rem] leading-tight font-semibold tabular-nums">{money(month.total)}</p>
      <p className="mt-1 mb-5 text-mute">{month.name}, {plural(month.orders, 'order')}</p>
      <div role="group" aria-label="Sales by month" className="flex gap-2">
        {months.map((item, position) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={position === index}
            aria-label={`${item.name}: ${money(item.total)}, ${plural(item.orders, 'order')}`}
            onClick={() => setIndex(position)}
            onMouseEnter={() => setIndex(position)}
            onFocus={() => setIndex(position)}
            className="flex h-[200px] min-w-0 flex-1 flex-col items-center justify-end"
          >
            <span className={cx('block w-8 lg:w-10', position === index ? 'bg-ink' : 'bg-[#b5b5b5]')} style={{ height: Math.max(2, (item.total / highest) * 160) }} />
            <span className={cx('mt-2 text-[0.9375rem]', position === index ? 'font-semibold' : 'text-mute')}>{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
