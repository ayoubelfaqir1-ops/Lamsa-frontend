import { Link, useParams } from 'react-router';
import { ApiError } from '@/api/client';
import { NotFound } from '@/components/layout/ErrorPage';
import { Gallery } from '@/components/ui/Gallery';
import { Crumbs, PageBody, Points, Section } from '@/components/ui/Section';
import { LoadError, Loading } from '@/components/ui/Status';
import { Timer } from '@/components/ui/Timer';
import { MakerPanel } from '@/features/catalog/MakerPanel';
import { CardGrid } from '@/features/catalog/ProductCard';
import { formatMoment, money, plural } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { usePageTitle } from '@/lib/usePageTitle';
import { AuctionCard } from './AuctionCard';
import { BidBox } from './BidBox';
import { BIDDING_STEPS } from './biddingSteps';
import { useAuction, useAuctions, useLiveBids } from './queries';

export function AuctionPage() {
  const { slug = '' } = useParams();
  const { data: auction, error, refetch } = useAuction(slug);
  const { data: others } = useAuctions({ per_page: 5 });
  usePageTitle(auction?.name);
  useLiveBids(auction);

  if (error instanceof ApiError && error.status === 404) return <NotFound />;
  if (error && !auction) return <LoadError error={error} retry={refetch} />;
  if (!auction) return <Loading />;

  const more = others?.data.filter((item) => item.id !== auction.id).slice(0, 4) ?? [];
  return (
    <>
      <PageBody>
        <Crumbs trail={[{ label: 'Live auctions', to: '/auctions' }, { label: auction.name }]} />
        <div className="grid gap-7 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <Gallery key={auction.id} photos={productPhotos(auction.slug, auction.images)} name={auction.name} />
          <div>
            <h1 className="title text-2xl leading-[1.1] md:text-[1.95rem]">{auction.name}</h1>
            <p className="mt-2 text-mute">
              by <Link to={`/makers/${auction.store.slug}`} className="text-ink underline underline-offset-4">{auction.store.name}</Link>
            </p>
            <dl className="my-6 grid grid-cols-2 border-y border-line py-4">
              <div>
                <dt className="text-[0.9375rem] text-mute">
                  {auction.bids_count > 0 ? `${auction.status === 'ended' ? 'Final price' : 'Current bid'}, ${plural(auction.bids_count, 'bid')}` : 'Starting price'}
                </dt>
                <dd aria-live="polite" className="mt-1 text-[1.75rem] leading-tight font-semibold tabular-nums">{money(auction.current_price)}</dd>
              </div>
              <div className="border-l border-line pl-5">
                <dt className="text-[0.9375rem] text-mute">{{ active: 'Ends in', scheduled: 'Starts', ended: 'Ended', cancelled: 'Cancelled' }[auction.status]}</dt>
                <dd className="mt-1 text-[1.75rem] leading-tight font-semibold">
                  {auction.status === 'active' ? <Timer endsAt={auction.ends_at} /> : <span className="text-lg">{formatMoment(auction.status === 'scheduled' ? auction.starts_at : auction.ends_at)}</span>}
                </dd>
              </div>
            </dl>
            <BidBox key={auction.id} auction={auction} />
          </div>
        </div>
      </PageBody>
      {auction.description && (
        <Section title="About this piece">
          <p className="reading mx-auto max-w-2xl text-center text-balance whitespace-pre-line">{auction.description}</p>
        </Section>
      )}
      <Section title="How bidding works"><Points items={BIDDING_STEPS} /></Section>
      <Section><MakerPanel slug={auction.store.slug} action="Visit the workshop" /></Section>
      {more.length > 0 && (
        <Section title="More auctions" link={{ to: '/auctions', label: 'See all auctions' }}>
          <CardGrid>{more.map((item) => <AuctionCard key={item.id} auction={item} />)}</CardGrid>
        </Section>
      )}
    </>
  );
}
