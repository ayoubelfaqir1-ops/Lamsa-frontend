import { Link } from 'react-router';
import { ApiError } from '@/api/client';
import { ButtonLink } from '@/components/ui/Button';
import { Crumbs, PageBody, PageTitle } from '@/components/ui/Section';
import { Empty, LoadError, Loading, Notice } from '@/components/ui/Status';
import { Stepper } from '@/components/ui/Stepper';
import { PiecePhoto } from '@/features/catalog/PiecePhoto';
import { money, plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';
import { groupByStore } from './groupByStore';
import type { CartLine } from './guestCart';
import { useCart, useChangeCart } from './useCart';

export function CartPage() {
  usePageTitle('Your cart');
  const { lines, count, total, isLoading, error, refetch } = useCart();
  const change = useChangeCart();
  const groups = groupByStore(lines);
  const blocked = lines.some((line) => !line.available);

  return (
    <PageBody>
      <Crumbs trail={[{ label: 'Cart' }]} />
      <PageTitle>Your cart</PageTitle>
      {isLoading && <Loading />}
      {error && <LoadError error={error} retry={refetch} />}
      {!isLoading && !error && lines.length === 0 && (
        <Empty action={<ButtonLink to="/shop">Shop all pieces</ButtonLink>}>Your cart is empty.</Empty>
      )}
      {lines.length > 0 && (
        <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:items-start lg:gap-16">
          <div className="grid gap-10">
            {change.error && <Notice tone="error">{change.error instanceof ApiError ? change.error.message : 'We couldn’t change your cart. Try again.'}</Notice>}
            {groups.map((group) => (
              <section key={group.store.id}>
                <h2 className="mb-3.5 text-lg font-semibold">From {group.store.name}</h2>
                <ul className="border-b border-line">
                  {group.lines.map((line) => (
                    <CartRow
                      key={line.productId}
                      line={line}
                      busy={change.isPending}
                      onQuantity={(quantity) => change.mutate({ type: 'quantity', productId: line.productId, quantity })}
                      onRemove={() => change.mutate({ type: 'remove', productId: line.productId })}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <aside className="bg-photo p-5 md:p-7 lg:sticky lg:top-40">
            <h2 className="text-lg font-semibold">Summary</h2>
            <dl className="mt-4">
              <div className="flex justify-between pb-4">
                <dt>{plural(count, 'piece')}</dt>
                <dd className="tabular-nums">{money(total)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="font-semibold">Total</dt>
                <dd className="text-2xl font-semibold tabular-nums">{money(total)}</dd>
              </div>
            </dl>
            {blocked ? (
              <p className="mt-5 text-clay">Remove the pieces that are no longer available to continue.</p>
            ) : (
              <ButtonLink to="/checkout" className="mt-5 w-full">Go to checkout</ButtonLink>
            )}
            {groups.length > 1 && (
              <p className="mt-4 text-[0.9375rem] text-mute">
                Your pieces come from {groups.length} workshops, so you’ll get {groups.length} orders and {groups.length} parcels.
              </p>
            )}
          </aside>
        </div>
      )}
    </PageBody>
  );
}

function CartRow({ line, busy, onQuantity, onRemove }: { line: CartLine; busy: boolean; onQuantity: (quantity: number) => void; onRemove: () => void }) {
  return (
    <li className="flex gap-4 border-t border-line py-5">
      <PiecePhoto slug={line.slug} className="aspect-[4/5] w-[84px] shrink-0 self-start md:w-24" />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-4">
          <Link to={`/pieces/${line.slug}`} className="font-medium underline-offset-4 hover:underline">{line.name}</Link>
          <span className="font-semibold whitespace-nowrap tabular-nums">{money(line.price * line.quantity)}</span>
        </div>
        <p className="mt-0.5 text-[0.9375rem] text-mute">{money(line.price)} each</p>
        {!line.available && <p className="mt-1 text-[0.9375rem] text-clay">{line.stock > 0 ? `Only ${line.stock} left` : 'No longer available'}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Stepper label={`How many ${line.name}`} value={line.quantity} max={Math.max(1, Math.min(line.stock, 100))} disabled={busy} onChange={onQuantity} />
          <button type="button" className="link-caps min-h-11" disabled={busy} onClick={onRemove} aria-label={`Remove ${line.name}`}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
