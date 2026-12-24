import { ButtonLink } from '@/components/ui/Button';
import { Crumbs, PageBody, PageTitle, Section } from '@/components/ui/Section';
import { Empty, LoadError, Loading } from '@/components/ui/Status';
import { usePageTitle } from '@/lib/usePageTitle';
import { MakerCard } from './MakerCard';
import { useMakers } from './queries';

export function MakersPage() {
  usePageTitle('Makers');
  const { makers, isPending, error, refetch } = useMakers();
  return (
    <>
      <PageBody>
        <Crumbs trail={[{ label: 'Makers' }]} />
        <PageTitle intro="Every workshop on Lamsa is checked before it opens. The makers run their own shop, set their own prices and sell to you directly.">Makers</PageTitle>
        {isPending && <Loading />}
        {error && <LoadError error={error} retry={refetch} />}
        {!isPending && !error && makers.length === 0 && <Empty>No workshops are open right now.</Empty>}
        <div className="grid gap-9 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {!isPending && makers.map((store) => <MakerCard key={store.id} store={store} />)}
        </div>
      </PageBody>
      <Section>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="title-section">Do you make things by hand?</h2>
            <p className="reading mt-4 mb-6 max-w-lg">Open your own workshop on Lamsa. You set the prices, sell or auction your pieces, and reach buyers without a middleman.</p>
            <ButtonLink to="/join">Join as a maker</ButtonLink>
          </div>
          <img src="/samples/weaver.jpg" alt="" loading="lazy" className="aspect-[5/4] w-full object-cover" />
        </div>
      </Section>
    </>
  );
}
