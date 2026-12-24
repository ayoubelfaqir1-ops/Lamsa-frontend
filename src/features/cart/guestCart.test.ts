import { beforeEach, describe, expect, it } from 'vitest';
import { groupByStore } from './groupByStore';
import { guestCart, type CartLine } from './guestCart';

const line = (productId: number, storeId = 1, quantity = 1): CartLine => ({
  productId, slug: `piece-${productId}`, name: `Piece ${productId}`, price: 100, quantity, stock: 3, store: { id: storeId, name: `Store ${storeId}` }, available: true,
});

describe('guestCart', () => {
  beforeEach(() => guestCart.clear());

  it('adds up the same piece, up to the stock', () => {
    guestCart.add(line(1, 1, 2));
    guestCart.add(line(1, 1, 2));
    expect(guestCart.get()).toMatchObject([{ productId: 1, quantity: 3 }]);
  });

  it('changes a quantity, removes a piece and stays in the browser', () => {
    guestCart.add(line(1));
    guestCart.add(line(2));
    guestCart.setQuantity(1, 0);
    guestCart.remove(2);
    expect(JSON.parse(localStorage.getItem('lamsa.cart')!)).toMatchObject([{ productId: 1, quantity: 1 }]);
  });
});

it('groups the cart by workshop, because each one sends its own parcel', () => {
  const groups = groupByStore([line(1, 1), line(2, 2), line(3, 1)]);
  expect(groups.map((group) => group.lines.map((item) => item.productId))).toEqual([[1, 3], [2]]);
});
