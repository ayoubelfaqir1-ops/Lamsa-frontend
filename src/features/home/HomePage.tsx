import { Link } from 'react-router';
import { Photo } from '@/components/ui/Photo';
import { Points, Section } from '@/components/ui/Section';
import { LoadError, Loading } from '@/components/ui/Status';
import { AuctionCard } from '@/features/auctions/AuctionCard';
import { useAuctions } from '@/features/auctions/queries';
import { MakerPanel } from '@/features/catalog/MakerPanel';
import { CardGrid, ProductCard } from '@/features/catalog/ProductCard';
import { useCategories, useProducts } from '@/features/catalog/queries';
import { plural } from '@/lib/format';
import { categoryPhoto } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { Hero } from './Hero';

const PROMISES = [
  { title: 'Checked before it’s listed', text: 'We look at every new piece before it goes online.' },
  { title: 'Priced by the maker', text: 'Artisans run their own shop on Lamsa and set every price themselves.' },
  { title: 'Sent from the workshop', text: 'Your piece is packed by the people who made it and shipped straight to you.' },
];

export function HomePage() {
  usePageTitle();
  const { data: categories = [] } = useCategories();
  const { data, error, isPending, refetch } = useProducts({ per_page: 8 });
  const { data: auctions } = useAuctions({ per_page: 3, status: 'live', sort: 'ending_soon' });
  const live = auctions?.data ?? [];
  const crafts = categories.filter((item) => item.products_count > 0 && categoryPhoto(item.slug, item.image)).slice(0, 3);
  const products = data?.data ?? [];

  return (
    <>
      <Hero />
      {crafts.length > 0 && (
        <Section title="Shop by craft" line={false}>
          <div className="grid grid-cols-3 gap-3 md:gap-6">
            {crafts.map((craft) => (
              <Link key={craft.id} to={`/shop?category=${craft.slug}`} className="group">
                <Photo src={categoryPhoto(craft.slug, craft.image)} alt="" className="aspect-square w-full md:aspect-[4/3]" />
                <span className="mt-3.5 block text-lg font-semibold underline-offset-4 group-hover:underline">{craft.name}</span>
                <span className="text-[0.9375rem] text-mute">{plural(craft.products_count, 'piece')}</span>
              </Link>
            ))}
          </div>
        </Section>
      )}
      <Section title="New pieces" link={{ to: '/shop', label: 'See all pieces' }}>
        {isPending && <Loading />}
        {error && <LoadError error={error} retry={refetch} />}
        <CardGrid>{products.map((product) => <ProductCard key={product.id} product={product} />)}</CardGrid>
      </Section>
      {live.length > 0 && (
        <Section title="Live auctions" intro="Place your bid before the timer ends. The highest bid wins the piece." link={{ to: '/auctions', label: 'See all auctions' }}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6">
            {live.map((auction) => <AuctionCard key={auction.id} auction={auction} />)}
          </div>
        </Section>
      )}
      {products[0] && (
        <Section><MakerPanel slug={products[0].store.slug} action="Visit the workshop" /></Section>
      )}
      <Section><Points items={PROMISES} /></Section>
    </>
  );
}
