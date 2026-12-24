import { ButtonLink } from '@/components/ui/Button';
import { Crumbs, PageBody, Section } from '@/components/ui/Section';
import { usePageTitle } from '@/lib/usePageTitle';

const VALUES = [
  { title: 'Authenticity first', text: 'We do not sell copies. Every artisan is checked and every piece is made by hand.' },
  { title: 'Fair value for the maker', text: 'The person who makes the piece should gain the most from selling it.' },
  { title: 'Trust on both sides', text: 'Buyers know what they’re getting. Artisans know they’ll be paid.' },
  { title: 'Local roots, wide reach', text: 'We are proudly Moroccan, and craft has no borders.' },
  { title: 'Community over competition', text: 'Reputation and quality matter more here than the lowest price.' },
];

export function MissionPage() {
  usePageTitle('Our mission');
  return (
    <>
      <PageBody>
        <Crumbs trail={[{ label: 'Our mission' }]} />
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
          <div className="max-md:order-2">
            <h1 className="title text-[1.625rem] leading-[1.1] md:text-[clamp(1.75rem,2.9vw,2.5rem)]">A dignified, modern place to sell Moroccan craft</h1>
            <p className="reading mt-5 max-w-lg">And for every buyer, a trusted path to the real thing. That is why Lamsa exists.</p>
          </div>
          <img src="/samples/portrait.jpg" alt="" className="aspect-[5/4] w-full object-cover" />
        </div>
      </PageBody>
      <Section title="Why we built it">
        <div className="reading mx-auto grid max-w-3xl gap-4">
          <p>For centuries, Moroccan craft has told the story of our people: in the geometry of a zellige tile, the texture of handwoven wool, the smell of tanned leather in the medina.</p>
          <p>Yet most of the artisans behind these objects stay invisible, underpaid and far from the people who love what they make.</p>
          <p>On Lamsa, artisans own their shop, set their prices and reach customers directly. Buyers know exactly who made what they’re holding, and why it matters.</p>
        </div>
      </Section>
      <section className="page-x bg-ink py-16 text-center text-white md:py-24">
        <h2 className="title mx-auto max-w-4xl text-[1.625rem] leading-[1.2] md:text-[clamp(1.75rem,2.9vw,2.5rem)]">A Morocco where craftsmanship is a viable career, not a dying trade.</h2>
        <p className="reading mx-auto mt-5 max-w-xl text-balance text-[#c8c8c8]">We imagine a young weaver in Azrou growing a business online, and a zellige master in Fes as easy to find as any global brand.</p>
      </section>
      <Section title="What we stand for" line={false}>
        <dl className="mx-auto max-w-3xl border-b border-line">
          {VALUES.map((value) => (
            <div key={value.title} className="border-t border-line py-4">
              <dt className="text-[1.0625rem] font-semibold">{value.title}</dt>
              <dd className="mt-1 text-mute">{value.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section>
        <div className="grid gap-3 md:grid-cols-2 md:gap-6">
          <Panel title="For makers" text="Weavers, potters, leather workers, jewellers, zellige artists, woodcarvers: if you make it with your hands, there’s a place for you here." to="/join" action="Join as a maker" />
          <Panel title="For buyers" text="Every piece comes with the story of the person who made it, and your purchase supports a real craftsperson in Morocco." to="/shop" action="Shop all pieces" />
        </div>
      </Section>
    </>
  );
}

function Panel({ title, text, to, action }: { title: string; text: string; to: string; action: string }) {
  return (
    <div className="flex flex-col items-center gap-4 bg-photo px-6 py-9 text-center">
      <h2 className="title-section">{title}</h2>
      <p className="max-w-md flex-1 leading-relaxed text-balance">{text}</p>
      <ButtonLink to={to}>{action}</ButtonLink>
    </div>
  );
}
