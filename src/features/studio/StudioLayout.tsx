import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { LoadError, Loading } from '@/components/ui/Status';
import { useAuth, useLogout } from '@/features/auth/queries';
import { cx } from '@/lib/cx';
import { ApplicationStatus } from './ApplicationStatus';
import { useMyStore, useWorkshopOrders } from './queries';
import { ShopForm } from './ShopForm';
import { ScrollMemory } from '@/components/layout/ScrollMemory';

const TABS = [
  { to: '/studio', label: 'Overview' },
  { to: '/studio/orders', label: 'Orders' },
  { to: '/studio/pieces', label: 'Pieces' },
  { to: '/studio/auctions', label: 'Auctions' },
  { to: '/studio/shop', label: 'My shop' },
];

export function StudioLayout() {
  const { user } = useAuth();
  const status = user?.artisan_profile?.status;
  const active = status === 'active';
  const store = useMyStore(active);

  return (
    <div className="min-h-dvh lg:flex">
      <SideMenu open={active && Boolean(store.data)} slug={store.data?.slug} />
      <main id="content" className="min-w-0 flex-1 px-5 pt-6 pb-16 lg:px-12 lg:pt-9">
        <div className="mx-auto max-w-[1120px]">
          {!active ? (
            <ApplicationStatus status={status ?? 'pending'} />
          ) : store.isPending ? (
            <Loading />
          ) : store.error ? (
            <LoadError error={store.error} retry={store.refetch} />
          ) : store.data === null ? (
            <>
              <h1 className="title-page">Open your shop</h1>
              <p className="mt-2 mb-8 text-mute">Your workshop is approved. Give your shop a name, then you can add your first piece.</p>
              <ShopForm store={null} />
            </>
          ) : (
            <Outlet />
          )}
        </div>
      </main>
      <ScrollMemory />
    </div>
  );
}

function SideMenu({ open: ready, slug }: { open: boolean; slug?: string }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }
  const quiet = 'flex min-h-11 items-center px-4 text-[#c8c8c8] hover:text-white';

  return (
    <header className="sticky top-0 z-20 bg-ink text-white lg:h-dvh lg:w-[248px] lg:shrink-0 lg:px-4 lg:py-7">
      <div className="flex h-[60px] items-center justify-between pr-2 pl-5 lg:h-auto lg:px-4">
        <Link to="/" aria-label="Lamsa, home"><img src="/brand/logo-white.svg" alt="" className="h-8 w-auto lg:h-10" /></Link>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 items-center gap-2.5 px-3 font-semibold lg:hidden">
          Menu <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </div>
      <div className={cx('px-1 pb-4 lg:mt-8 lg:block lg:p-0', !open && 'hidden')}>
        {ready && (
          <nav aria-label="Workshop" className="grid gap-0.5">
            {TABS.map((tab) => (
              <NavLink key={tab.to} to={tab.to} end={tab.to === '/studio'} className={({ isActive }) => cx('flex min-h-[46px] items-center justify-between px-4', isActive ? 'bg-white font-semibold text-ink' : 'hover:bg-ink-soft')}>
                {tab.label}
                {tab.to === '/studio/orders' && <NewOrders />}
              </NavLink>
            ))}
          </nav>
        )}
        <div className={cx(ready && 'mt-4 border-t border-ink-soft pt-3 lg:mt-6 lg:pt-4')}>
          {slug && <Link to={`/makers/${slug}`} className={quiet}>See my shop page</Link>}
          <Link to="/account/details" className={quiet}>My details</Link>
          <button type="button" className={cx(quiet, 'w-full')} onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/') })}>Log out</button>
        </div>
      </div>
    </header>
  );
}

function NewOrders() {
  const { data = [] } = useWorkshopOrders();
  const count = data.filter((order) => order.status === 'pending').length;
  if (count === 0) return null;
  return <span className="min-w-[22px] bg-clay px-1.5 text-center text-[0.9375rem] leading-[22px] font-semibold text-white">{count}<span className="sr-only"> new</span></span>;
}
