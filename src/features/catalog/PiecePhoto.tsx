import { Photo } from '@/components/ui/Photo';
import { productPhotos } from '@/lib/images';
import { useAllProducts, useProduct } from './queries';

/** Photo of a piece in the cart, where the API only sends its slug. */
export function PiecePhoto({ slug, className }: { slug: string; className?: string }) {
  const { data } = useProduct(slug);
  return <Photo src={data && productPhotos(data.slug, data.images)[0]} alt="" className={className} />;
}

/** Photo of a piece in an order, where the API only sends its ID. */
export function OrderedPhoto({ productId, className }: { productId: number; className?: string }) {
  const { data } = useAllProducts();
  const product = data?.find((item) => item.id === productId);
  return <Photo src={product && productPhotos(product.slug, product.images)[0]} alt="" className={className} />;
}
