import { Link } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { usePages } from '@/features/content/queries';

const LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/auctions', label: 'Auctions' },
  { to: '/makers', label: 'Makers' },
  { to: '/mission', label: 'Our mission' },
  { to: '/join', label: 'Join as a maker' },
];

export function Footer() {
  const { data: pages = [] } = usePages();
  const links = [...LINKS, ...pages.map((page) => ({ to: `/pages/${page.slug}`, label: page.title }))];
  return (
    <footer className="page-x bg-ink text-white">
      <div className="mx-auto max-w-page pt-12 pb-8 md:pt-20">
        <div className="flex flex-wrap items-center justify-between gap-7">
          <p className="title max-w-md text-[1.625rem] leading-[1.15] md:text-[2.1rem]">Bring home something made by hand</p>
          <ButtonLink to="/auctions" look="outline-white">Browse live auctions</ButtonLink>
        </div>
        <nav aria-label="Footer" className="mt-9 grid grid-cols-2 gap-x-6 border-t border-mute pt-5 md:mt-12 md:grid-cols-4">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="flex min-h-11 items-center underline-offset-4 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <img src="/brand/word-white.svg" alt="Lamsa" className="mt-9 w-full" />
        <p className="mt-8 text-[0.9375rem] text-[#c8c8c8]">© {new Date().getFullYear()} Lamsa</p>
      </div>
    </footer>
  );
}
