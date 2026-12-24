import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Crumbs, PageBody, PageTitle } from '@/components/ui/Section';
import { useAuth, useLogout } from '@/features/auth/queries';
import { cx } from '@/lib/cx';

const TABS = [
  { to: '/account', label: 'Orders' },
  { to: '/account/bids', label: 'Bids' },
  { to: '/account/favourites', label: 'Favourites' },
  { to: '/account/details', label: 'My details' },
];

export function AccountLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const logout = useLogout();
  const title = TABS.find((tab) => tab.to === pathname)?.label ?? 'My account';

  return (
    <PageBody>
      <Crumbs trail={[{ label: 'My account', to: '/account' }, { label: title }]} />
      <PageTitle>{title}</PageTitle>
      <div className="grid gap-8 lg:grid-cols-[210px_1fr] lg:gap-12">
        <nav aria-label="My account">
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-0">
            {TABS.map((tab) => (
              <li key={tab.to}>
                <NavLink
                  to={tab.to}
                  end
                  className={({ isActive }) =>
                    cx('flex min-h-11 items-center justify-center border px-4 lg:justify-start', isActive ? 'border-ink bg-ink font-semibold text-white' : 'border-field lg:border-transparent hover:bg-photo')
                  }
                >
                  {tab.label}
                </NavLink>
              </li>
            ))}
            {user?.role === 'artisan' && (
              <li>
                <NavLink to="/studio" className="flex min-h-11 items-center justify-center border border-field px-4 hover:bg-photo lg:justify-start lg:border-transparent">My workshop</NavLink>
              </li>
            )}
          </ul>
          <button type="button" className="link-caps mt-4 min-h-11 lg:px-4" onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/') })}>
            Log out
          </button>
        </nav>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </PageBody>
  );
}
