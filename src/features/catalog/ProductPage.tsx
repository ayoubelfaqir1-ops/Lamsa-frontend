import { Link, useParams } from 'react-router';
import { ApiError } from '@/api/client';
import type { ProductDetail } from '@/api/types';
import { NotFound } from '@/components/layout/ErrorPage';
import { Gallery } from '@/components/ui/Gallery';
import { Crumbs, PageBody, Section } from '@/components/ui/Section';
import { Stars } from '@/components/ui/Stars';
import { LoadError, Loading } from '@/components/ui/Status';
import { AddToCart } from '@/features/cart/AddToCart';
import { SaveButton } from '@/features/favourites/HeartButton';
import { money, plural } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { MakerPanel } from './MakerPanel';
import { CardGrid, ProductCard } from './ProductCard';
import { useProduct, useProducts } from './queries';
import { Reviews } from './Reviews';

export function ProductPage() {
  const { slug = '' } = useParams();
  const { data: product, error, refetch } = useProduct(slug);
  usePageTitle(product?.name);

  if (error instanceof ApiError && error.status === 404) return <NotFound />;
  if (error) return <LoadError error={error} retry={refetch} />;
  if (!product) return <Loading />;
  // A new piece starts with its first photo and one in the basket.
  return <Piece key={product.id} product={product} />;
}

function Piece({ product }: { product: ProductDetail }) {
  const { data: others } = useProducts({ per_page: 5 });
  const more = others?.data.filter((item) => item.id !== product.id).slice(0, 4) ?? [];
  const facts = [
    { label: 'Craft', value: product.category.name },
    { label: 'Made in', value: [product.artisan.city, product.artisan.region].filter(Boolean).join(', ') },
    { label: 'In stock', value: product.stock > 0 ? String(product.stock) : 'Sold out' },
  ].filter((fact) => fact.value);

  return (
    <>
      <PageBody>
        <Crumbs trail={[{ label: product.category.name, to: `/shop?category=${product.category.slug}` }, { label: product.name }]} />
        <div className="grid gap-7 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <Gallery photos={productPhotos(product.slug, product.images)} name={product.name} />
          <div>
            <h1 className="title text-2xl leading-[1.1] md:text-[1.95rem]">{product.name}</h1>
            <p className="mt-2 text-mute">
              by <Link to={`/makers/${product.store.slug}`} className="text-ink underline underline-offset-4">{product.store.name}</Link>
            </p>
            {product.review_summary.count > 0 && (
              <p className="mt-3 flex items-center gap-2.5 text-[0.9375rem]">
                <Stars rating={product.review_summary.average_rating} />
                {plural(product.review_summary.count, 'review')}
              </p>
            )}
            <p className="mt-5 text-2xl font-semibold tabular-nums">{money(product.price)}</p>
            {product.description && <p className="reading mt-4 whitespace-pre-line">{product.description}</p>}
            <div className="mt-6 grid gap-3">
              <AddToCart product={product} />
              <SaveButton id={product.id} />
            </div>
            <dl className="mt-8 border-b border-line">
              {facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-6 border-t border-line py-3">
                  <dt className="text-mute">{fact.label}</dt>
                  <dd className="text-right">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </PageBody>
      <Section><MakerPanel slug={product.store.slug} action="Visit the workshop" /></Section>
      <Section title="Reviews"><Reviews slug={product.slug} /></Section>
      {more.length > 0 && (
        <Section title="You may also like" link={{ to: '/shop', label: 'See all pieces' }}>
          <CardGrid>{more.map((item) => <ProductCard key={item.id} product={item} />)}</CardGrid>
        </Section>
      )}
    </>
  );
}
