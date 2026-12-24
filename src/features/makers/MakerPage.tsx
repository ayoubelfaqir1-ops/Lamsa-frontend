import { useParams } from 'react-router';
import { ApiError } from '@/api/client';
import { NotFound } from '@/components/layout/ErrorPage';
import { Photo } from '@/components/ui/Photo';
import { Crumbs, PageBody, Section } from '@/components/ui/Section';
import { Empty, LoadError, Loading } from '@/components/ui/Status';
import { AuctionCard } from '@/features/auctions/AuctionCard';
import { useAuctions } from '@/features/auctions/queries';
import { CardGrid, ProductCard } from '@/features/catalog/ProductCard';
import { useAllProducts, useStore } from '@/features/catalog/queries';
import { plural } from '@/lib/format';
import { storePhoto } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { MakerCard } from './MakerCard';
import { craftAndCity, useMakers } from './queries';

export function MakerPage() {
  const { slug = '' } = useParams();
  const { data: store, error, refetch } = useStore(slug);
  const { data: products = [], isPending } = useAllProducts();
  const { data: auctions } = useAuctions({ per_page: 50 });
  const { makers } = useMakers();
  usePageTitle(store?.name);

  if (error instanceof ApiError && error.status === 404) return <NotFound />;
  if (error) return <LoadError error={error} retry={refetch} />;
  if (!store) return <Loading />;

  const pieces = products.filter((product) => product.store.slug === slug);
  const live = auctions?.data.filter((auction) => auction.store.slug === slug) ?? [];
  const others = makers.filter((maker) => maker.slug !== slug).slice(0, 2);
  const count = pieces.length + live.length;

  return (
    <>
      <PageBody>
        <Crumbs trail={[{ label: 'Makers', to: '/makers' }, { label: store.name }]} />
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
          <div className="max-md:order-2">
            <h1 className="title-page">{store.name}</h1>
            <p className="mt-2.5 text-mute">{craftAndCity(store)}</p>
            {store.artisan?.bio && <p className="reading mt-5 whitespace-pre-line">{store.artisan.bio}</p>}
            {store.description && <p className="reading mt-4 whitespace-pre-line">{store.description}</p>}
          </div>
          <Photo src={storePhoto(store.slug, store.logo_url)} alt="" className="aspect-[5/4] w-full" />
        </div>
      </PageBody>
      <Section title="From the workshop" intro={isPending ? undefined : plural(count, 'piece')}>
        {!isPending && count === 0 && <Empty>This workshop has no pieces online right now.</Empty>}
        <CardGrid>
          {live.map((auction) => <AuctionCard key={`auction-${auction.id}`} auction={auction} />)}
          {pieces.map((product) => <ProductCard key={product.id} product={product} />)}
        </CardGrid>
      </Section>
      {others.length > 0 && (
        <Section title="Other makers" link={{ to: '/makers', label: 'See all makers' }}>
          <div className="grid gap-9 md:grid-cols-2 md:gap-6">{others.map((maker) => <MakerCard key={maker.id} store={maker} />)}</div>
        </Section>
      )}
    </>
  );
}
