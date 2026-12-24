import { ButtonLink } from '@/components/ui/Button';
import { Photo } from '@/components/ui/Photo';
import { storePhoto } from '@/lib/images';
import { useStore } from './queries';

/** Workshop photo beside a few words about the maker. */
export function MakerPanel({ slug, action }: { slug: string; action: string }) {
  const { data: store } = useStore(slug);
  if (!store) return null;
  return (
    <div className="grid md:grid-cols-2 md:gap-6">
      <Photo src={storePhoto(store.slug, store.logo_url)} alt="" className="aspect-[5/4] w-full" />
      <div className="flex flex-col items-center justify-center gap-4 bg-photo px-6 py-10 text-center">
        <h2 className="title-section">{store.name}</h2>
        {store.description && <p className="reading max-w-md text-balance">{store.description}</p>}
        <ButtonLink to={`/makers/${store.slug}`} className="mt-1">{action}</ButtonLink>
      </div>
    </div>
  );
}
