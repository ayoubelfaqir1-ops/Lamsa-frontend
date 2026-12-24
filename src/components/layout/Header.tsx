import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useCart } from '@/features/cart/useCart';
import { useCategories } from '@/features/catalog/queries';
import { cx } from '@/lib/cx';

const caps = 'text-[0.9375rem] font-semibold tracking-[0.06em] uppercase';

/** `overHero` lets the header lie over the Home video, white until the page scrolls. */
export function Header({ overHero = false }: { overHero?: boolean }) {
  const [panel, setPanel] = useState<'menu' | 'search' | null>(null);
  const location = useLocation();
  const scrolled = useScrolled(overHero);
  const clear = overHero && !scrolled && !panel;

  // Close the phone menu when the page changes.
  const [lastLocation, setLastLocation] = useState(location);
  if (lastLocation !== location) {
    setLastLocation(location);
    setPanel(null);
  }

  const toggle = (name: 'menu' | 'search') => setPanel((open) => (open === name ? null : name));

  return (
    <header className={cx('sticky top-0 z-20', overHero && 'h-0')}>
      <div className={cx('border-b transition-colors duration-200', clear ? 'border-transparent text-white' : 'border-line bg-white text-ink')}>
        <div className="page-x max-lg:px-2">
          <div className="mx-auto grid h-16 max-w-page grid-cols-[1fr_auto_1fr] items-center lg:h-[84px] lg:gap-6">
            <div className="flex">
              <div className="flex lg:hidden">
                <IconButton icon={panel === 'menu' ? 'close' : 'menu'} label="Menu" open={panel === 'menu'} onClick={() => toggle('menu')} />
                <IconButton icon="search" label="Search" open={panel === 'search'} onClick={() => toggle('search')} />
              </div>
              <SearchForm className="hidden w-full max-w-[260px] lg:flex" />
            </div>
            <Link to="/" aria-label="Lamsa, home">
              <img src={clear ? '/brand/logo-white.svg' : '/brand/logo-black.svg'} alt="" className="h-[34px] w-auto lg:h-[50px]" />
            </Link>
            <div className="flex justify-end lg:-mr-2.5 lg:gap-2">
              <IconLink to="/account" icon="user" label="Account" />
              <IconLink to="/account/favourites" icon="heart" label="Favourites" className="max-lg:hidden" />
              <CartLink />
            </div>
          </div>
          <nav aria-label="Main" className="hidden flex-wrap items-center justify-center gap-x-9 pb-3 lg:flex">
            <Links className="py-2.5 whitespace-nowrap" divider />
          </nav>
        </div>
        {panel === 'search' && (
          <div className="px-5 pb-3.5 lg:hidden">
            <SearchForm autoFocus className="flex" />
          </div>
        )}
        {panel === 'menu' && (
          <nav aria-label="Menu" className="max-h-[calc(100dvh-4rem)] overflow-auto border-t border-line px-5 pt-2 pb-4 lg:hidden">
            <Links className="flex min-h-12 items-center border-b border-line" />
            <NavLink to="/account/favourites" className={cx(caps, 'flex min-h-12 items-center')}>
              Favourites
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}

function Links({ className, divider = false }: { className: string; divider?: boolean }) {
  const { data: categories = [] } = useCategories();
  const { search } = useLocation();
  const current = new URLSearchParams(search).get('category');
  const link = (to: string, label: string, active?: boolean) => (
    <NavLink key={to} to={to} end className={({ isActive }) => cx(caps, className, 'underline-offset-8 hover:underline', (active ?? isActive) && divider && 'underline')}>
      {label}
    </NavLink>
  );
  return (
    <>
      {link('/shop', 'All pieces', false)}
      {categories.map((category) => link(`/shop?category=${category.slug}`, category.name, current === category.slug))}
      {divider && <span aria-hidden="true" className="h-4 w-px bg-current" />}
      {link('/auctions', 'Live auctions')}
      {link('/makers', 'Makers')}
    </>
  );
}

function SearchForm({ className, autoFocus }: { className: string; autoFocus?: boolean }) {
  const navigate = useNavigate();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }
  return (
    <form role="search" onSubmit={submit} className={cx('h-11 items-center', className)}>
      <button type="submit" aria-label="Search" className="flex h-11 w-8 items-center">
        <Icon name="search" />
      </button>
      <input
        type="search"
        name="q"
        maxLength={100}
        autoFocus={autoFocus}
        aria-label="Search"
        placeholder="Search"
        className="h-[34px] min-w-0 flex-1 rounded-none border-b border-current bg-transparent placeholder:text-current"
      />
    </form>
  );
}

function IconButton({ icon, label, open, onClick }: { icon: IconName; label: string; open: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} aria-expanded={open} onClick={onClick} className="flex size-11 items-center justify-center">
      <Icon name={icon} />
    </button>
  );
}

function IconLink({ to, icon, label, className, children }: { to: string; icon: IconName; label: string; className?: string; children?: ReactNode }) {
  return (
    <Link to={to} aria-label={label} className={cx('relative flex size-11 items-center justify-center', className)}>
      <Icon name={icon} />
      {children}
    </Link>
  );
}

function CartLink() {
  const { count } = useCart();
  return (
    <IconLink to="/cart" icon="bag" label={count > 0 ? `Cart, ${count} in it` : 'Cart'}>
      {count > 0 && (
        <span className="absolute top-0 right-0 min-w-5 bg-clay px-1 text-center text-[0.9375rem] leading-5 font-semibold text-white">{count}</span>
      )}
    </IconLink>
  );
}

function useScrolled(enabled: boolean) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [enabled]);
  return scrolled;
}
