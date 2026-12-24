import type { Store } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { LoadError, Loading, Notice } from '@/components/ui/Status';
import { usePageTitle } from '@/lib/usePageTitle';
import { useMyStore, useSaveStore } from './queries';
import { ShopForm } from './ShopForm';
import { StudioTitle } from './StudioTitle';

export function ShopPage() {
  usePageTitle('My shop');
  const { data: store, error, refetch } = useMyStore();
  if (error) return <LoadError error={error} retry={refetch} />;
  if (!store) return <Loading />;
  return (
    <>
      <StudioTitle title="My shop" />
      <OpenSwitch store={store} />
      <ShopForm key={store.id} store={store} />
    </>
  );
}

function OpenSwitch({ store }: { store: Store }) {
  const save = useSaveStore();
  function flip() {
    const form = new FormData();
    form.set('name', store.name);
    form.set('description', store.description ?? '');
    form.set('is_active', store.is_active ? '0' : '1');
    save.mutate({ exists: true, form });
  }
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-line p-5">
      <div>
        <p className="font-semibold">{store.is_active ? 'Your shop is open' : 'Your shop is closed'}</p>
        <p className="mt-1 text-[0.9375rem] text-mute">{store.is_active ? 'Buyers can see your shop page.' : 'Buyers can’t see your shop page. Orders already placed still need to be sent.'}</p>
      </div>
      <Button size="sm" look="secondary" busy={save.isPending} onClick={flip}>{store.is_active ? 'Close it for now' : 'Open it again'}</Button>
      {save.error && <Notice tone="error">We couldn’t change it. Try again.</Notice>}
    </div>
  );
}
