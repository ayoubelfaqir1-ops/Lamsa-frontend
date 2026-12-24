import { ApiError } from '@/api/client';
import type { OwnProduct } from '@/api/types';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Photo } from '@/components/ui/Photo';
import { Empty, LoadError, Loading, Notice, Tag } from '@/components/ui/Status';
import { Stepper } from '@/components/ui/Stepper';
import { money } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { useSetStock, useTogglePiece, useWorkshopProducts } from './queries';
import { StudioTitle } from './StudioTitle';

export function PiecesPage() {
  usePageTitle('Pieces');
  const { data, error, isPending, refetch } = useWorkshopProducts();
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  const online = data.filter((product) => pieceState(product).label === 'Online').length;
  const waiting = data.filter((product) => product.status === 'pending').length;
  return (
    <>
      <StudioTitle title="Pieces" intro={`${online} online, ${waiting} in review, ${data.length} in all`} action={<ButtonLink to="/studio/pieces/new">Add a piece</ButtonLink>} />
      {data.length === 0 ? (
        <Empty action={<ButtonLink to="/studio/pieces/new">Add a piece</ButtonLink>}>You have no pieces yet.</Empty>
      ) : (
        <ul className="border-b border-line">{data.map((product) => <PieceRow key={product.id} product={product} />)}</ul>
      )}
    </>
  );
}

function pieceState(product: OwnProduct): { label: string; tone: 'solid' | 'quiet' | 'alert' } {
  if (product.status === 'pending') return { label: 'In review', tone: 'quiet' };
  if (product.status === 'suspended') return { label: 'Blocked', tone: 'alert' };
  if (!product.is_published || product.status === 'inactive') return { label: 'Hidden', tone: 'quiet' };
  return product.stock === 0 ? { label: 'Sold out', tone: 'quiet' } : { label: 'Online', tone: 'solid' };
}

function PieceRow({ product }: { product: OwnProduct }) {
  const toggle = useTogglePiece();
  const stock = useSetStock();
  const state = pieceState(product);
  const shownStock = stock.isPending ? stock.variables.stock : product.stock;
  const problem = toggle.error ?? stock.error;
  return (
    <li className="border-t border-line py-4">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 md:grid-cols-[auto_2fr_1fr_auto_110px_auto]">
        <Photo src={productPhotos(product.slug, product.images)[0]} alt="" className="aspect-[4/5] w-14" />
        <div>
          <p className="font-medium">{product.name}</p>
          <p className="text-[0.9375rem] text-mute">{product.category?.name}</p>
        </div>
        <p className="tabular-nums max-md:col-span-2">{money(product.price)}</p>
        <div className="max-md:col-span-2">
          <Stepper label={`Stock of ${product.name}`} min={0} max={9999} value={shownStock} disabled={stock.isPending} onChange={(value) => stock.mutate({ product, stock: value })} />
        </div>
        <div className="max-md:col-span-2"><Tag tone={state.tone}>{state.label}</Tag></div>
        <div className="flex gap-2 max-md:col-span-2">
          <Button size="sm" look="secondary" className="min-w-[92px]" disabled={product.status === 'suspended'} busy={toggle.isPending} onClick={() => toggle.mutate(product.id)}>
            {product.is_published ? 'Hide' : 'Show'}
          </Button>
          <ButtonLink size="sm" look="secondary" to={`/studio/pieces/${product.id}`}>Edit</ButtonLink>
        </div>
      </div>
      {problem && <div className="mt-3"><Notice tone="error">{problem instanceof ApiError ? problem.message : 'We couldn’t save it. Try again.'}</Notice></div>}
    </li>
  );
}
