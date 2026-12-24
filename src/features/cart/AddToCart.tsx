import { useState } from 'react';
import { Link } from 'react-router';
import { ApiError } from '@/api/client';
import type { ProductDetail } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Status';
import { Stepper } from '@/components/ui/Stepper';
import { useChangeCart } from './useCart';

export function AddToCart({ product }: { product: ProductDetail }) {
  const [quantity, setQuantity] = useState(1);
  const change = useChangeCart();
  if (product.stock === 0) return <Notice>This piece is sold out.</Notice>;

  const line = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    price: Number(product.price),
    quantity,
    stock: product.stock,
    store: product.store,
    available: true,
  };
  return (
    <>
      <div className="flex gap-3">
        <Stepper label="How many" value={quantity} max={Math.min(product.stock, 100)} onChange={setQuantity} />
        <Button className="flex-1" busy={change.isPending} onClick={() => change.mutate({ type: 'add', line })}>Add to cart</Button>
      </div>
      {change.isSuccess && (
        <Notice>
          Added to your cart. <Link to="/cart" className="font-semibold underline underline-offset-4">See my cart</Link>
        </Notice>
      )}
      {change.error && <Notice tone="error">{change.error instanceof ApiError ? change.error.message : 'We couldn’t add it. Try again.'}</Notice>}
    </>
  );
}
