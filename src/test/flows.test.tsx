import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { guestCart } from '@/features/cart/guestCart';
import { session } from '@/lib/session';
import { renderApp } from './renderApp';

const wait = { timeout: 5000 };

async function logIn(user: UserEvent, email: string) {
  await user.type(await screen.findByLabelText('Email', {}, wait), email);
  await user.type(screen.getByLabelText('Password'), 'password');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

it('takes a visitor from a piece to a placed order', async () => {
  session.set(null);
  guestCart.clear();
  const { router, user } = renderApp('/pieces/handmade-tagine');
  await user.click(await screen.findByRole('button', { name: 'Add to cart' }, wait));
  await waitFor(() => expect(guestCart.get()).toHaveLength(1));

  await router.navigate('/checkout');
  await logIn(user, 'sara.buyer@lamsa.ma');

  // The visitor's cart must follow into the account.
  await user.type(await screen.findByLabelText('City', {}, wait), 'Rabat');
  expect(guestCart.get()).toHaveLength(0);
  await user.click(screen.getByRole('button', { name: 'Place order' }));
  expect(await screen.findByRole('heading', { name: 'Thank you, your order is placed' }, wait)).toBeVisible();
}, 20_000);

it('refuses a wrong password', async () => {
  session.set(null);
  const { user } = renderApp('/login');
  await user.type(await screen.findByLabelText('Email', {}, wait), 'sara.buyer@lamsa.ma');
  await user.type(screen.getByLabelText('Password'), 'wrong');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByText(/credentials are incorrect/, {}, wait)).toBeVisible();
  expect(session.get()).toBeNull();
}, 20_000);

it('refuses a low bid, then takes the lead', async () => {
  session.set('mock-14');
  const { user } = renderApp('/auctions/atlas-ceramic-vessel');
  const field = await screen.findByLabelText('Your bid in MAD', {}, wait);
  await user.type(field, '300');
  await user.click(screen.getByRole('button', { name: 'Place bid' }));
  expect((await screen.findAllByText(/Bid at least 330 MAD/, {}, wait)).length).toBeGreaterThan(0);
  await user.clear(field);
  await user.type(field, '400');
  await user.click(screen.getByRole('button', { name: 'Place bid' }));
  expect(await screen.findByText(/You’re leading with 400 MAD/, {}, wait)).toBeVisible();
}, 20_000);

it('keeps buyers out of the studio', async () => {
  session.set('mock-14');
  const { router } = renderApp('/studio/orders');
  await waitFor(() => expect(router.state.location.pathname).not.toMatch(/^\/studio/), wait);
}, 20_000);

it('lets a maker confirm an order', async () => {
  session.set('mock-2');
  const { user } = renderApp('/studio/orders');
  const row = (await screen.findByText(/Order 1046/, {}, wait)).closest('li')!;
  await user.click(within(row).getByRole('button', { name: 'Confirm' }));
  expect(await within(row).findByRole('button', { name: 'Mark as shipped' }, wait)).toBeVisible();
}, 20_000);
