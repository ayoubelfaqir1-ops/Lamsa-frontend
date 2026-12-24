import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Pager } from '@/components/ui/Pager';
import { Crumbs, PageBody, PageTitle } from '@/components/ui/Section';
import { Empty, LoadError, Loading } from '@/components/ui/Status';
import { cx } from '@/lib/cx';
import { plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';
import { CardGrid, ProductCard } from './ProductCard';
import { useCategories, useProducts } from './queries';
import { PRICES, readFilters, SORTS } from './shopFilters';

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const filters = readFilters(params);
  const { data: categories = [] } = useCategories();
  const { data, error, isPending, isPlaceholderData, refetch } = useProducts(filters);

  const category = categories.find((item) => item.slug === filters.category);
  const title = filters.q ? `Results for “${filters.q}”` : (category?.name ?? 'All pieces');
  usePageTitle(title);

  function change(name: string, value: string | null) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      if (name !== 'page') next.delete('page');
      return next;
    }, { preventScrollReset: name !== 'page' });
  }
  const filtered = ['q', 'category', 'price'].some((name) => params.has(name));

  return (
    <PageBody>
      <Crumbs trail={category ? [{ label: 'All pieces', to: '/shop' }, { label: category.name }] : [{ label: 'All pieces' }]} />
      <PageTitle>{title}</PageTitle>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-mute">{data ? plural(data.meta.total, 'piece') : ''}</p>
        <div className="flex gap-3 max-md:w-full">
          <Button size="sm" look="secondary" className="flex-1 lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
            Filter
          </Button>
          <label className="flex flex-1 items-center gap-3">
            <span className="whitespace-nowrap max-md:sr-only">Sort by</span>
            <select value={filters.sort ?? 'newest'} onChange={(event) => change('sort', event.target.value === 'newest' ? null : event.target.value)} className="h-11 w-full border border-field bg-white px-3">
              {SORTS.map((sort) => (
                <option key={sort.key} value={sort.key}>{sort.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[210px_1fr] lg:gap-10">
        <div className={cx('lg:block', !open && 'hidden')}>
          <FilterGroup title="Craft" name="category" value={params.get('category')} onChange={change}
            options={categories.map((item) => ({ key: item.slug, label: item.name, count: item.products_count }))} />
          <FilterGroup title="Price in MAD" name="price" value={params.get('price')} onChange={change} options={PRICES} />
          {filtered && (
            <button type="button" className="link-caps mt-4 min-h-11" onClick={() => setParams({})}>
              Clear filters
            </button>
          )}
        </div>
        <div className={cx('min-w-0', isPlaceholderData && 'opacity-60')}>
          {isPending && <Loading />}
          {error && <LoadError error={error} retry={refetch} />}
          {data?.data.length === 0 && (
            <Empty action={<Button look="secondary" onClick={() => setParams({})}>See all pieces</Button>}>
              No pieces match your search.
            </Empty>
          )}
          {data && data.data.length > 0 && (
            <>
              <CardGrid>
                {data.data.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </CardGrid>
              <Pager meta={data.meta} onChange={(page) => change('page', String(page))} />
            </>
          )}
        </div>
      </div>
    </PageBody>
  );
}

interface Option {
  key: string;
  label: string;
  count?: number;
}

/** One choice per group, because the API takes one craft and one price range at a time. */
function FilterGroup({ title, name, value, options, onChange }: {
  title: string;
  name: string;
  value: string | null;
  options: Option[];
  onChange: (name: string, value: string | null) => void;
}) {
  return (
    <fieldset className="border-t border-line py-4">
      <legend className="float-left mb-1 w-full font-semibold">{title}</legend>
      <div className="clear-both">
        {[{ key: '', label: 'All' } as Option, ...options].map((option) => (
          <label key={option.key} className={cx('flex min-h-11 items-center gap-3 lg:min-h-9', option.count === 0 ? 'text-field' : 'cursor-pointer')}>
            <input
              type="radio"
              name={name}
              className="size-[18px] accent-ink"
              disabled={option.count === 0}
              checked={(value ?? '') === option.key}
              onChange={() => onChange(name, option.key || null)}
            />
            <span className="flex-1">{option.label}</span>
            {option.count !== undefined && <span className="text-[0.9375rem] text-mute">{option.count}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
