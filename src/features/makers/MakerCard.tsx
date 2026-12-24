import { Link } from 'react-router';
import type { Store } from '@/api/types';
import { Photo } from '@/components/ui/Photo';
import { plural } from '@/lib/format';
import { storePhoto } from '@/lib/images';
import { craftAndCity } from './queries';

export function MakerCard({ store }: { store: Store }) {
  return (
    <Link to={`/makers/${store.slug}`} className="group block">
      <Photo src={storePhoto(store.slug, store.logo_url)} alt="" className="aspect-[5/4] w-full" />
      <h3 className="mt-4 text-lg font-semibold underline-offset-4 group-hover:underline">{store.name}</h3>
      <p className="mt-0.5 text-mute">{craftAndCity(store)}</p>
      {store.products_count != null && <p className="text-[0.9375rem] text-mute">{plural(store.products_count, 'piece')}</p>}
    </Link>
  );
}
