import type { components } from './schema';

type Schemas = components['schemas'];

/**
 * The generated types, corrected where the live API answers differently:
 * prices of products are strings ("177.00") and images are lists of addresses.
 */
export type Money = string | number;

export interface Meta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
export interface Page<T> {
  data: T[];
  meta: Meta;
}
export interface Named {
  id: number;
  name: string;
  slug: string;
}

export type Category = Schemas['CategoryResource'];
export type Review = Schemas['ReviewResource'];
export type Bid = Schemas['BidResource'];
export type Cart = Schemas['CartResource'];
export type CartItem = Schemas['CartItemResource'];
export type OrderStatus = Schemas['OrderStatus'];
export type OrderItem = Schemas['OrderItemResource'];
export type Order = Schemas['OrderResource'];
export type PageLink = Schemas['PageListResource'];
export type PageContent = Schemas['PageDetailResource'];
export type ArtisanStatus = Schemas['ArtisanStatus'];
export type ProductStatus = Schemas['ProductStatus'];

export type Product = Omit<Schemas['ProductCatalogResource'], 'images' | 'price' | 'category' | 'store'> & {
  price: Money;
  images: string[];
  category: Named;
  store: Named;
};

export type ProductDetail = Omit<Schemas['ProductDetailResource'], 'images' | 'price' | 'category' | 'store'> & {
  price: Money;
  images: string[];
  category: Named;
  store: Named & { rating: number };
};

export type OwnProduct = Omit<Schemas['Product'], 'images' | 'price'> & {
  price: Money;
  images: string[] | null;
  category?: Named;
  total_units_sold?: Money | null;
};

export type Auction = Omit<Schemas['AuctionResource'], 'winner' | 'artisan' | 'store' | 'category'> & {
  store: Named;
  category: Named;
  winner: { id: number | null; name: string | null } | null;
  artisan: Schemas['AuctionResource']['artisan'] | null;
};

export type Store = Omit<Schemas['StoreResource'], 'logo_url'> & { logo_url: string | null };

export type User = Omit<Schemas['UserResource'], 'role'> & { role: 'buyer' | 'artisan' | 'admin' };
