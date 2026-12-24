import { http, HttpResponse } from 'msw';
import { config } from '@/lib/config';
import * as db from './data';

const url = (path: string) => `${config.apiUrl}${path}`;
const PASSWORD = 'password';

const fail = (status: number, message: string, errors?: Record<string, string[]>) =>
  HttpResponse.json({ message, ...(errors && { errors }) }, { status });

function paginate<T>(items: T[], request: Request, fallback = 10) {
  const query = new URL(request.url).searchParams;
  const per_page = Number(query.get('per_page')) || fallback;
  const current_page = Number(query.get('page')) || 1;
  return {
    data: items.slice((current_page - 1) * per_page, current_page * per_page),
    meta: { current_page, last_page: Math.max(1, Math.ceil(items.length / per_page)), per_page, total: items.length },
  };
}

const currentUser = (request: Request) => {
  const id = Number(request.headers.get('Authorization')?.replace('Bearer mock-', ''));
  return db.users.find((user) => user.id === id);
};
type User = (typeof db.users)[number];
type Handler = (context: { request: Request; params: Record<string, string>; user: User }) => Response | Promise<Response>;

const signedIn = (handler: Handler) => async ({ request, params }: { request: Request; params: object }) => {
  const user = currentUser(request);
  return user ? handler({ request, params: params as Record<string, string>, user }) : fail(401, 'Unauthenticated.');
};

const category = (id: number) => db.categories.find((item) => item.id === id)!;
const store = (id: number) => db.stores.find((item) => item.id === id)!;
const brief = ({ id, name, slug }: { id: number; name: string; slug: string }) => ({ id, name, slug });
const visible = () => db.products.filter((product) => product.is_published && product.status === 'active');
type Product = (typeof db.products)[number];

const catalogue = (product: Product) => {
  const reviews = db.reviews.filter((review) => review.product_id === product.id);
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / (reviews.length || 1);
  return { ...product, category: brief(category(product.category_id)), store: brief(store(product.store_id)), reviews_avg_rating: average, reviews_count: reviews.length };
};
const detail = (product: Product) => {
  const card = catalogue(product);
  return { ...card, store: { ...card.store, rating: 4.5 }, artisan: store(product.store_id).artisan, review_summary: { average_rating: card.reviews_avg_rating, count: card.reviews_count } };
};

function auctionResource(auction: (typeof db.auctions)[number]) {
  const bids = db.bids.filter((bid) => bid.auction_id === auction.id).sort((a, b) => b.amount - a.amount);
  const current_price = bids[0]?.amount ?? auction.starting_price;
  const winner = db.users.find((user) => user.id === auction.winner_id);
  return {
    ...auction,
    current_price,
    minimum_next_bid: current_price + 10,
    is_published: auction.status !== 'ended',
    can_accept_bids: auction.status === 'active',
    bids_count: bids.length,
    highest_bid: bids[0] ? bidResource(bids[0]) : null,
    winner: winner ? { id: winner.id, name: winner.name } : null,
    category: brief(category(auction.category_id)),
    store: brief(store(auction.store_id)),
    artisan: null,
    created_at: auction.starts_at,
  };
}
const bidResource = ({ user_id, name, ...bid }: db.MockBid) => ({ ...bid, bidder: { id: user_id, name } });

function orderResource(order: db.MockOrder) {
  const items = order.lines.map((line, index) => {
    const product = db.products.find((item) => item.id === line.product_id)!;
    return { id: order.id * 10 + index, product_id: product.id, artisan_id: order.artisan_id, product_name: product.name, quantity: line.quantity, unit_price: Number(product.price), subtotal: Number(product.price) * line.quantity };
  });
  return { ...order, lines: undefined, payment_status: 'pending', items, total_amount: items.reduce((sum, item) => sum + item.subtotal, 0), artisan: { id: order.artisan_id, store_name: store(order.artisan_id).name, artisan_name: null }, updated_at: order.created_at };
}

function cartResource(user: User) {
  const items = [...(db.cart.get(user.id) ?? new Map<number, number>())].map(([product_id, quantity]) => {
    const product = db.products.find((item) => item.id === product_id)!;
    return { id: product_id, product_id, product_name: product.name, product_slug: product.slug, unit_price: Number(product.price), quantity, subtotal: Number(product.price) * quantity, stock_available: product.stock, is_available: product.stock >= quantity, store: { id: product.store_id, name: store(product.store_id).name } };
  });
  return { id: user.id, user_id: user.id, items, total_items: items.length, total_price: items.reduce((sum, item) => sum + item.subtotal, 0), has_unavailable_items: false };
}
function putInCart(user: User, id: number, quantity: number, add: boolean) {
  const lines = db.cart.get(user.id) ?? new Map<number, number>();
  lines.set(id, (add ? (lines.get(id) ?? 0) : 0) + quantity);
  db.cart.set(user.id, lines);
}

const own = (user: User) => ('artisan_profile' in user ? user.artisan_profile!.id : 0);

export const handlers = [
  http.get(url('/categories'), () => HttpResponse.json({ data: db.categories.map((item) => ({ ...item, description: null, image: null, products_count: visible().filter((product) => product.category_id === item.id).length })) })),
  http.get(url('/products'), ({ request }) => {
    const query = new URL(request.url).searchParams;
    const q = query.get('q')?.toLowerCase();
    const min = Number(query.get('min_price') ?? 0);
    const max = Number(query.get('max_price') ?? Infinity);
    const sort = query.get('sort');
    const found = visible().filter((product) =>
      (!q || product.name.toLowerCase().includes(q)) &&
      (!query.get('category') || category(product.category_id).slug === query.get('category')) &&
      Number(product.price) >= min && Number(product.price) <= max);
    if (sort === 'price_low') found.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'price_high') found.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === 'name') found.sort((a, b) => a.name.localeCompare(b.name));
    return HttpResponse.json(paginate(found.map(catalogue), request, 12));
  }),
  http.get(url('/products/:slug'), ({ params }) => {
    const product = visible().find((item) => item.slug === params.slug);
    return product ? HttpResponse.json({ data: detail(product) }) : fail(404, 'Product not found.');
  }),
  http.get(url('/products/:slug/reviews'), ({ params, request }) => {
    const product = db.products.find((item) => item.slug === params.slug);
    return HttpResponse.json(paginate(db.reviews.filter((review) => review.product_id === product?.id), request));
  }),
  http.post(url('/products/:id/reviews'), signedIn(async ({ request, params, user }) => {
    const product_id = Number(params.id);
    if (db.reviews.some((review) => review.product_id === product_id && review.user_id === user.id)) return fail(422, 'You have already reviewed this product.');
    const body = (await request.json()) as { rating: number; comment: string };
    const review = { id: db.reviews.length + 1, user_id: user.id, product_id, ...body, user: { id: user.id, name: user.name }, created_at: new Date().toISOString() };
    db.reviews.unshift(review);
    return HttpResponse.json({ data: review }, { status: 201 });
  })),
  http.get(url('/stores/:slug'), ({ params }) => {
    const found = db.stores.find((item) => item.slug === params.slug && item.is_active);
    return found ? HttpResponse.json({ data: { ...found, products_count: visible().filter((product) => product.store_id === found.id).length } }) : fail(404, 'Store not found or is currently inactive.');
  }),
  http.get(url('/pages'), () => HttpResponse.json({ data: db.pages.map(({ title, slug }) => ({ title, slug })) })),
  http.get(url('/pages/:slug'), ({ params }) => {
    const page = db.pages.find((item) => item.slug === params.slug);
    return page ? HttpResponse.json({ data: page }) : fail(404, 'Page not found.');
  }),

  http.post(url('/auth/login'), async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    const user = db.users.find((item) => item.email === body.email);
    if (!user || body.password !== PASSWORD) return fail(422, 'The provided credentials are incorrect.', { email: ['The provided credentials are incorrect.'] });
    return HttpResponse.json({ access_token: `mock-${user.id}`, token_type: 'Bearer', user });
  }),
  http.post(url('/auth/register'), async ({ request }) => {
    const body = (await request.json()) as { email: string };
    if (db.users.some((user) => user.email === body.email)) return fail(422, 'The email has already been taken.', { email: ['The email has already been taken.'] });
    return HttpResponse.json({ message: 'User registered successfully.' }, { status: 201 });
  }),
  http.get(url('/auth/me'), signedIn(({ user }) => HttpResponse.json({ user }))),
  http.post(url('/auth/logout'), signedIn(() => HttpResponse.json({ message: 'Logged out successfully' }))),
  http.put(url('/auth/profile'), signedIn(async ({ request, user }) => HttpResponse.json({ user: Object.assign(user, await request.json()) }))),
  http.put(url('/auth/password'), signedIn(async ({ request }) => {
    const body = (await request.json()) as { current_password: string };
    return body.current_password === PASSWORD ? HttpResponse.json({ message: 'Password updated successfully' }) : fail(422, 'The password is incorrect.', { current_password: ['The password is incorrect.'] });
  })),

  http.get(url('/favorites'), signedIn(({ request, user }) => HttpResponse.json(paginate(visible().filter((product) => db.favourites.get(user.id)?.has(product.id)).map(detail), request)))),
  http.post(url('/products/:id/favorite'), signedIn(({ params, user }) => {
    const saved = db.favourites.get(user.id) ?? new Set<number>();
    const id = Number(params.id);
    const favorited = !saved.delete(id);
    if (favorited) saved.add(id);
    db.favourites.set(user.id, saved);
    return HttpResponse.json({ data: { favorited, product_id: id } });
  })),

  http.get(url('/cart'), signedIn(({ user }) => HttpResponse.json({ data: cartResource(user) }))),
  http.post(url('/cart/sync'), signedIn(async ({ request, user }) => {
    const { items } = (await request.json()) as { items: { product_id: number; quantity: number }[] };
    items.forEach((item) => putInCart(user, item.product_id, item.quantity, true));
    return HttpResponse.json({ data: cartResource(user) });
  })),
  http.post(url('/cart/items/:id'), signedIn(async ({ request, params, user }) => {
    putInCart(user, Number(params.id), ((await request.json()) as { quantity: number }).quantity, true);
    return HttpResponse.json({ message: 'Product added to cart successfully.' }, { status: 201 });
  })),
  http.patch(url('/cart/items/:id'), signedIn(async ({ request, params, user }) => {
    putInCart(user, Number(params.id), ((await request.json()) as { quantity: number }).quantity, false);
    return HttpResponse.json({ message: 'Cart item updated successfully.' });
  })),
  http.delete(url('/cart/items/:id'), signedIn(({ params, user }) => {
    db.cart.get(user.id)?.delete(Number(params.id));
    return HttpResponse.json({ message: 'Product removed from cart.' });
  })),
  http.post(url('/checkout'), signedIn(async ({ request, user }) => {
    const body = (await request.json()) as { shipping_address: string; payment_method: string; notes: string | null };
    const lines = [...(db.cart.get(user.id) ?? [])].map(([product_id, quantity]) => ({ product_id, quantity }));
    if (lines.length === 0) return fail(422, 'Your cart is empty.');
    const makers = [...new Set(lines.map((line) => db.products.find((product) => product.id === line.product_id)!.artisan_id))];
    const created = makers.map((artisan_id, index) => ({
      id: Math.max(...db.orders.map((order) => order.id)) + index + 1, user_id: user.id, artisan_id, status: 'pending', ...body, created_at: new Date().toISOString(),
      lines: lines.filter((line) => db.products.find((product) => product.id === line.product_id)!.artisan_id === artisan_id),
    }));
    db.orders.unshift(...created);
    db.cart.delete(user.id);
    return HttpResponse.json({ data: created.map(orderResource) }, { status: 201 });
  })),
  http.get(url('/buyer/orders'), signedIn(({ request, user }) => HttpResponse.json(paginate(db.orders.filter((order) => order.user_id === user.id).map(orderResource), request)))),
  http.post(url('/buyer/orders/:id/cancel'), signedIn(({ params }) => {
    const order = db.orders.find((item) => item.id === Number(params.id));
    if (order?.status !== 'pending') return fail(422, 'Only pending orders can be cancelled.');
    order.status = 'cancelled';
    return HttpResponse.json({ data: orderResource(order) });
  })),

  http.get(url('/auctions'), ({ request }) => {
    const status = new URL(request.url).searchParams.get('status');
    const wanted = status === 'live' ? ['active'] : status ? [status] : ['active', 'scheduled'];
    return HttpResponse.json(paginate(db.auctions.filter((item) => wanted.includes(item.status)).sort((a, b) => a.ends_at.localeCompare(b.ends_at)).map(auctionResource), request, 12));
  }),
  http.get(url('/auctions/:id'), ({ params }) => {
    const auction = db.auctions.find((item) => item.slug === params.id || item.id === Number(params.id));
    return auction ? HttpResponse.json({ data: auctionResource(auction) }) : fail(404, 'Auction not found.');
  }),
  http.post(url('/auctions/:id/bids'), signedIn(async ({ request, params, user }) => {
    const auction = db.auctions.find((item) => item.id === Number(params.id))!;
    const { amount } = (await request.json()) as { amount: number };
    const { current_price } = auctionResource(auction);
    if (amount <= current_price) return fail(422, `Your bid must strictly exceed the current price of ${current_price}.`);
    const bid = { id: db.bids.length + 1, auction_id: auction.id, amount, user_id: user.id, name: user.name, created_at: new Date().toISOString() };
    db.bids.push(bid);
    return HttpResponse.json({ data: bidResource(bid) }, { status: 201 });
  })),
  http.get(url('/buyer/bids'), signedIn(({ request, user }) => HttpResponse.json(paginate(db.bids.filter((bid) => bid.user_id === user.id).reverse().map(bidResource), request, 15)))),
  http.delete(url('/buyer/bids/:id'), signedIn(({ params }) => {
    const index = db.bids.findIndex((bid) => bid.id === Number(params.id));
    if (index >= 0) db.bids.splice(index, 1);
    return HttpResponse.json({ message: 'Bid withdrawn successfully.' });
  })),

  http.get(url('/artisan/store'), signedIn(({ user }) => {
    const found = db.stores.find((item) => item.artisan_id === own(user));
    return found ? HttpResponse.json({ data: found }) : fail(404, 'No store has been created yet.');
  })),
  http.post(url('/artisan/store/update'), signedIn(async ({ request, user }) => {
    const form = await request.formData();
    const found = db.stores.find((item) => item.artisan_id === own(user))!;
    found.name = String(form.get('name'));
    found.description = String(form.get('description'));
    if (form.has('is_active')) found.is_active = form.get('is_active') === '1';
    return HttpResponse.json({ data: found });
  })),
  http.get(url('/artisan/orders'), signedIn(({ request, user }) => HttpResponse.json(paginate(db.orders.filter((order) => order.artisan_id === own(user)).map(orderResource), request)))),
  http.patch(url('/artisan/orders/:id/status'), signedIn(async ({ request, params }) => {
    const order = db.orders.find((item) => item.id === Number(params.id))!;
    order.status = ((await request.json()) as { status: string }).status;
    return HttpResponse.json({ data: orderResource(order) });
  })),
  http.get(url('/artisan/products'), signedIn(({ user }) => HttpResponse.json({ products: db.products.filter((product) => product.artisan_id === own(user)).map((product) => ({ ...product, category: category(product.category_id) })) }))),
  http.post(url('/artisan/products'), signedIn(async ({ request, user }) => {
    const form = await request.formData();
    const name = String(form.get('name'));
    const product = { ...db.products[0], id: db.products.length + 1, name, slug: name.toLowerCase().replace(/\W+/g, '-'), price: String(form.get('price')), stock: Number(form.get('stock')), category_id: Number(form.get('category_id')), description: String(form.get('description')), images: ['/samples/bowls-rust.jpg'], status: 'pending' as const, is_published: form.get('is_published') === '1', total_units_sold: 0, store_id: own(user), artisan_id: own(user) };
    db.products.unshift(product);
    return HttpResponse.json({ product }, { status: 201 });
  })),
  http.post(url('/artisan/products/:id'), signedIn(async ({ request, params }) => {
    const form = await request.formData();
    const product = db.products.find((item) => item.id === Number(params.id))!;
    Object.assign(product, { name: form.get('name') ?? product.name, price: form.get('price') ?? product.price, stock: Number(form.get('stock') ?? product.stock), description: form.get('description'), is_published: form.get('is_published') === '1' });
    return HttpResponse.json({ product });
  })),
  http.put(url('/artisan/products/:id'), signedIn(async ({ request, params }) => HttpResponse.json({ product: Object.assign(db.products.find((item) => item.id === Number(params.id))!, await request.json()) }))),
  http.patch(url('/artisan/products/:id/toggle-publish'), signedIn(({ params }) => {
    const product = db.products.find((item) => item.id === Number(params.id))!;
    product.is_published = !product.is_published;
    return HttpResponse.json({ is_published: product.is_published });
  })),
  http.delete(url('/artisan/products/:id'), signedIn(({ params }) => {
    db.products.splice(db.products.findIndex((item) => item.id === Number(params.id)), 1);
    return HttpResponse.json({ message: 'Product deleted successfully.' });
  })),
  http.get(url('/artisan/auctions'), signedIn(({ request, user }) => HttpResponse.json(paginate(db.auctions.filter((item) => item.store_id === own(user)).map(auctionResource), request)))),
  http.post(url('/artisan/auctions'), signedIn(async ({ request, user }) => {
    const body = (await request.json()) as Partial<(typeof db.auctions)[number]> & { name: string; starts_at: string };
    const auction = { ...db.auctions[0], ...body, id: db.auctions.length + 1, slug: body.name.toLowerCase().replace(/\W+/g, '-'), store_id: own(user), status: new Date(body.starts_at) > new Date() ? 'scheduled' : 'active' };
    db.auctions.push(auction);
    return HttpResponse.json({ data: auctionResource(auction) }, { status: 201 });
  })),
  http.patch(url('/artisan/auctions/:id'), signedIn(async ({ request, params }) => HttpResponse.json({ data: auctionResource(Object.assign(db.auctions.find((item) => item.id === Number(params.id))!, await request.json())) }))),
  http.delete(url('/artisan/auctions/:id/cancel'), signedIn(({ params }) => {
    const auction = db.auctions.find((item) => item.id === Number(params.id))!;
    auction.status = 'cancelled';
    return HttpResponse.json({ data: auctionResource(auction) });
  })),
];
