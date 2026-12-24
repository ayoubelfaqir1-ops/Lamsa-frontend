import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { api } from '@/api/client';
import type { Order, User } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Field, TextArea } from '@/components/ui/Field';
import { Crumbs, PageBody, PageTitle } from '@/components/ui/Section';
import { Loading } from '@/components/ui/Status';
import { useAuth } from '@/features/auth/queries';
import { groupByStore } from '@/features/cart/groupByStore';
import type { CartLine } from '@/features/cart/guestCart';
import { useCart } from '@/features/cart/useCart';
import { PiecePhoto } from '@/features/catalog/PiecePhoto';
import { config } from '@/lib/config';
import { cx } from '@/lib/cx';
import { money, plural } from '@/lib/format';
import { required, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';
import { joinAddress } from './address';

const PAYMENTS = [
  { key: 'cash', label: 'Cash on delivery', text: 'Pay when each parcel arrives.' },
  { key: 'card', label: 'Bank card', text: 'You enter your card on a secure payment page after this step.' },
] as const;

export function CheckoutPage() {
  usePageTitle('Checkout');
  const { user } = useAuth();
  const { lines, total, isLoading } = useCart();
  // Stays true while the cart empties, so a placed order doesn't bounce back to the cart.
  const [placed, setPlaced] = useState(false);

  if (!user || isLoading) return <Loading />;
  if (!placed && (lines.length === 0 || lines.some((line) => !line.available))) return <Navigate to="/cart" replace />;
  return <CheckoutForm user={user} lines={lines} total={total} onPlaced={() => setPlaced(true)} />;
}

function CheckoutForm({ user, lines, total, onPlaced }: { user: User; lines: CartLine[]; total: number; onPlaced: () => void }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [payment, setPayment] = useState<'cash' | 'card'>('cash');
  const groups = groupByStore(lines);
  const methods = PAYMENTS.filter((method) => method.key === 'cash' || config.cardPayments);
  const form = useForm(
    { name: user.name, phone: user.phone ?? '', street: user.address ?? '', city: '', postcode: '', notes: '' },
    {
      name: required('Enter the name for the parcel.'),
      phone: (value) => (/^[+\d][\d\s().-]{7,19}$/.test(value.trim()) ? undefined : 'Enter a phone number the carrier can call.'),
      street: required('Enter your street and number.'),
      city: required('Enter your city.'),
    },
  );
  const order = useMutation({
    mutationFn: (body: { shipping_address: string; payment_method: string; notes: string | null }) =>
      api<{ data: Order[] }>('/checkout', { method: 'POST', body }),
  });

  return (
    <PageBody>
      <Crumbs trail={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <PageTitle>Checkout</PageTitle>
      <form
        noValidate
        className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-start lg:gap-16"
        onSubmit={form.submit(async ({ notes, ...address }) => {
          const { data } = await order.mutateAsync({
            shipping_address: joinAddress(address),
            payment_method: payment,
            notes: notes.trim() || null,
          });
          onPlaced();
          await navigate('/checkout/done', { replace: true, state: { orders: data } });
          client.invalidateQueries({ queryKey: ['me'] });
          client.invalidateQueries({ queryKey: ['products'] });
        })}
      >
        <div className="grid gap-9">
          <fieldset className="grid gap-5">
            <legend className="mb-4 text-lg font-semibold">Delivery address</legend>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Full name" autoComplete="name" maxLength={100} {...form.field('name')} />
              <Field label="Phone" type="tel" autoComplete="tel" maxLength={20} {...form.field('phone')} />
            </div>
            <Field label="Address" autoComplete="street-address" maxLength={250} {...form.field('street')} />
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="City" autoComplete="address-level2" maxLength={80} {...form.field('city')} />
              <Field label="Postcode (optional)" autoComplete="postal-code" maxLength={12} {...form.field('postcode')} />
            </div>
          </fieldset>
          <fieldset className="border-t border-line pt-7">
            <legend className="float-left mb-4 w-full text-lg font-semibold">Payment</legend>
            <div className="clear-both grid gap-3">
              {methods.map((method) => (
                <label key={method.key} className={cx('flex cursor-pointer gap-3.5 border p-4', payment === method.key ? 'border-ink' : 'border-field')}>
                  <input type="radio" name="payment" className="mt-1 size-[18px] accent-ink" checked={payment === method.key} onChange={() => setPayment(method.key)} />
                  <span>
                    <span className="block font-semibold">{method.label}</span>
                    <span className="text-[0.9375rem] text-mute">{method.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="border-t border-line pt-7">
            <TextArea label="Note to the makers (optional)" rows={3} maxLength={500} hint="Anything they should know?" {...form.field('notes')} />
          </div>
        </div>
        <aside className="bg-photo p-5 md:p-7 lg:sticky lg:top-40">
          <h2 className="text-lg font-semibold">Your pieces</h2>
          {groups.map((group) => (
            <section key={group.store.id} className="mt-5">
              <h3 className="text-[0.9375rem] text-mute">{group.store.name}</h3>
              <ul>
                {group.lines.map((line) => (
                  <li key={line.productId} className="mt-3 flex items-center gap-3.5">
                    <PiecePhoto slug={line.slug} className="aspect-[4/5] w-14 shrink-0" />
                    <span className="min-w-0 flex-1">
                      {line.name}
                      <span className="block text-[0.9375rem] text-mute">{plural(line.quantity, 'piece')}</span>
                    </span>
                    <span className="whitespace-nowrap tabular-nums">{money(line.price * line.quantity)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="mt-6 flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-semibold tabular-nums">{money(total)}</span>
          </div>
          <Button type="submit" busy={form.busy} className="mt-5 w-full">Place order</Button>
          {form.formError && <p role="alert" className="mt-4 text-clay">{form.formError}</p>}
          {groups.length > 1 && <p className="mt-4 text-[0.9375rem] text-mute">You’ll get {groups.length} orders, one from each workshop.</p>}
        </aside>
      </form>
    </PageBody>
  );
}
