import { ButtonLink } from '@/components/ui/Button';
import { Empty, LoadError, Loading } from '@/components/ui/Status';
import { CardGrid, ProductCard } from '@/features/catalog/ProductCard';
import { useFavourites } from '@/features/favourites/queries';
import { plural } from '@/lib/format';
import { usePageTitle } from '@/lib/usePageTitle';

export function FavouritesPage() {
  usePageTitle('Favourites');
  const { data, error, isPending, refetch } = useFavourites();
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  if (data.length === 0) {
    return (
      <Empty action={<ButtonLink to="/shop">Shop all pieces</ButtonLink>}>
        You have no favourites yet. Tap the heart on any piece to keep it here.
      </Empty>
    );
  }
  return (
    <>
      <p className="mb-6 text-mute">{plural(data.length, 'piece')}. Tap a heart to remove a piece.</p>
      <CardGrid>{data.map((product) => <ProductCard key={product.id} product={product} />)}</CardGrid>
    </>
  );
}
