import type { ProductFilters } from './queries';

export const PRICES = [
  { key: 'under-150', label: 'Under 150', max_price: 149.99 },
  { key: '150-300', label: '150 to 300', min_price: 150, max_price: 300 },
  { key: 'over-300', label: 'Over 300', min_price: 300.01 },
];

export const SORTS = [
  { key: 'newest', label: 'Newest' },
  { key: 'price_low', label: 'Price, low to high' },
  { key: 'price_high', label: 'Price, high to low' },
  { key: 'rating', label: 'Best rated' },
  { key: 'name', label: 'Name' },
];

/** Reads the shop filters from the address, ignoring anything the API would refuse. */
export function readFilters(params: URLSearchParams): ProductFilters {
  const price = PRICES.find((range) => range.key === params.get('price'));
  const sort = SORTS.find((option) => option.key === params.get('sort'));
  const page = Number(params.get('page'));
  return {
    q: params.get('q')?.slice(0, 100) || undefined,
    category: params.get('category') || undefined,
    min_price: price?.min_price,
    max_price: price?.max_price,
    sort: sort?.key,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    per_page: 12,
  };
}
