import { useNavigate, useLocation } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/features/auth/queries';
import { cx } from '@/lib/cx';
import { useFavourites, useToggleFavourite } from './queries';

function useHeart(id: number) {
  const { isSignedIn } = useAuth();
  const { data } = useFavourites();
  const toggle = useToggleFavourite();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const stored = data?.some((piece) => piece.id === id) ?? false;
  // Show the change at once, before the API answers.
  const saved = toggle.isPending ? !stored : stored;
  const press = () => {
    if (!isSignedIn) navigate(`/login?next=${encodeURIComponent(pathname + search)}`);
    else if (!toggle.isPending) toggle.mutate(id);
  };
  return { saved, press };
}

/** Heart in the corner of a card. */
export function HeartButton({ id, name }: { id: number; name: string }) {
  const { saved, press } = useHeart(id);
  return (
    <button
      type="button"
      onClick={press}
      aria-pressed={saved}
      aria-label={`Save ${name} to favourites`}
      className={cx('absolute top-1 right-1 flex size-11 items-center justify-center', saved && 'text-clay')}
    >
      <Icon name="heart" size={22} filled={saved} />
    </button>
  );
}

/** Full-width button on the product page. */
export function SaveButton({ id }: { id: number }) {
  const { saved, press } = useHeart(id);
  return (
    <button type="button" onClick={press} aria-pressed={saved} className="flex min-h-[50px] w-full items-center justify-center gap-2.5 border border-ink font-semibold hover:bg-photo">
      <span className={cx(saved && 'text-clay')}>
        <Icon name="heart" size={22} filled={saved} />
      </span>
      {saved ? 'Saved to favourites' : 'Save to favourites'}
    </button>
  );
}
