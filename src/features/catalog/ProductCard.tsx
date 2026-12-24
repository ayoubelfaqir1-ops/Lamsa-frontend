import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Product, ProductDetail } from '@/api/types';
import { Photo } from '@/components/ui/Photo';
import { HeartButton } from '@/features/favourites/HeartButton';
import { money } from '@/lib/format';
import { productPhotos } from '@/lib/images';

export function ProductCard({ product }: { product: Product | ProductDetail }) {
  return (
    <article className="relative min-w-0">
      <Link to={`/pieces/${product.slug}`} className="group block">
        <Photo src={productPhotos(product.slug, product.images)[0]} alt={product.name} className="aspect-[4/5] w-full" />
        <h3 className="mt-3.5 font-medium underline-offset-4 group-hover:underline">{product.name}</h3>
        <p className="mt-0.5 text-[0.9375rem] text-mute">{product.store.name}</p>
        <p className="mt-1.5 font-semibold tabular-nums">{money(product.price)}</p>
        {product.stock === 0 && <p className="mt-0.5 text-[0.9375rem] text-mute">Sold out</p>}
        {product.stock > 0 && product.stock <= 3 && <p className="mt-0.5 text-[0.9375rem] text-mute">Only {product.stock} left</p>}
      </Link>
      <HeartButton id={product.id} name={product.name} />
    </article>
  );
}

/** Four in a row on desktop, two on phones. */
export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-11 lg:grid-cols-4">{children}</div>;
}
