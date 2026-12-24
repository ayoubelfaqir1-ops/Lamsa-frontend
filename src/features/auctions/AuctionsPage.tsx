import { Link } from 'react-router';
import type { Auction } from '@/api/types';
import { ButtonLink } from '@/components/ui/Button';
import { Photo } from '@/components/ui/Photo';
import { Crumbs, PageBody, PageTitle, Points, Section } from '@/components/ui/Section';
import { Empty, LoadError, Loading } from '@/components/ui/Status';
import { Timer } from '@/components/ui/Timer';
import { CardGrid } from '@/features/catalog/ProductCard';
import { money, plural } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { AuctionCard } from './AuctionCard';
import { BIDDING_STEPS } from './biddingSteps';
import { useAuctions } from './queries';

export function AuctionsPage() {
  usePageTitle('Live auctions');
  const { data, error, isPending, refetch } = useAuctions({ per_page: 50, sort: 'ending_soon' });
  const auctions = data?.data ?? [];
  const live = auctions.filter((auction) => auction.status === 'active');
  const first = live[0];
  const rest = [...live.slice(1), ...auctions.filter((auction) => auction.status === 'scheduled')];

  return (
    <>
      <PageBody>
        <Crumbs trail={[{ label: 'Live auctions' }]} />
        <PageTitle intro="Each piece is one of a kind. The highest bid wins when the timer ends.">Live auctions</PageTitle>
        {isPending && <Loading />}
        {error && <LoadError error={error} retry={refetch} />}
        {data && auctions.length === 0 && (
          <Empty action={<ButtonLink to="/shop">Shop all pieces</ButtonLink>}>No auctions right now. New ones open here as makers create them.</Empty>
        )}
        {first && <EndingFirst auction={first} />}
      </PageBody>
      {rest.length > 0 && (
        <Section title={first ? 'Also live, and coming up' : 'Coming up'}>
          <CardGrid>{rest.map((auction) => <AuctionCard key={auction.id} auction={auction} />)}</CardGrid>
        </Section>
      )}
      <Section title="How bidding works"><Points items={BIDDING_STEPS} /></Section>
    </>
  );
}

function EndingFirst({ auction }: { auction: Auction }) {
  return (
    <div className="grid md:grid-cols-2 md:gap-6">
      <Link to={`/auctions/${auction.slug}`}>
        <Photo src={productPhotos(auction.slug, auction.images)[0]} alt={auction.name} className="aspect-square w-full" />
      </Link>
      <div className="flex flex-col justify-center bg-photo px-6 py-9 md:px-12">
        <p className="font-semibold">Ending first</p>
        <h2 className="title mt-2 text-2xl leading-[1.1] md:text-[1.95rem]">{auction.name}</h2>
        <p className="mt-2 text-mute">
          by <Link to={`/makers/${auction.store.slug}`} className="text-ink underline underline-offset-4">{auction.store.name}</Link>
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-5 border-y border-line py-4">
          <div>
            <dt className="text-[0.9375rem] text-mute">{auction.bids_count > 0 ? `Current bid, ${plural(auction.bids_count, 'bid')}` : 'Starting price'}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{money(auction.current_price)}</dd>
          </div>
          <div>
            <dt className="text-[0.9375rem] text-mute">Ends in</dt>
            <dd className="mt-1 text-2xl font-semibold"><Timer endsAt={auction.ends_at} /></dd>
          </div>
        </dl>
        <ButtonLink to={`/auctions/${auction.slug}`} className="mt-6 md:self-start">Place a bid</ButtonLink>
      </div>
    </div>
  );
}
