import { Outlet, ScrollRestoration, useMatches } from 'react-router';
import { useGuestCartSync } from '@/features/cart/useCart';
import { Footer } from './Footer';
import { Header } from './Header';

export interface RouteHandle {
  /** The page opens with a full-width video, and the header lies over it. */
  overHero?: boolean;
}

export function RootLayout() {
  useGuestCartSync();
  const overHero = useMatches().some((match) => (match.handle as RouteHandle | undefined)?.overHero);
  return (
    <>
      <a href="#content" className="sr-only z-30 bg-white p-3 focus:not-sr-only focus:fixed">
        Skip to content
      </a>
      <Header overHero={overHero} />
      <main id="content" className="min-h-[60vh]">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  );
}
