import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFound } from '@/components/layout/ErrorPage';
import type { Auction } from '@/api/types';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Field, Select, TextArea } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Photo } from '@/components/ui/Photo';
import { LoadError, Loading, Notice } from '@/components/ui/Status';
import { useCategories } from '@/features/catalog/queries';
import { cx } from '@/lib/cx';
import { money, plural } from '@/lib/format';
import { photoUrl, productPhotos } from '@/lib/images';
import { required, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';
import { fromLocalInput, toLocalInput } from './localTime';
import { useMyStore, useSaveAuction, useWorkshopAuctions, useWorkshopProducts } from './queries';
import { StudioTitle } from './StudioTitle';

const BACK = { to: '/studio/auctions', label: 'Back to auctions' };

export function AuctionFormPage() {
  const { id } = useParams();
  const { data, error, isPending, refetch } = useWorkshopAuctions();
  usePageTitle(id ? 'Edit an auction' : 'Create an auction');
  if (!id) return <AuctionForm />;
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  const auction = data.find((item) => item.id === Number(id));
  return auction ? <AuctionForm key={auction.id} auction={auction} /> : <NotFound />;
}

function AuctionForm({ auction }: { auction?: Auction }) {
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { data: products = [] } = useWorkshopProducts();
  const { data: store } = useMyStore();
  const save = useSaveAuction();
  const [images, setImages] = useState<string[]>(auction?.images ?? []);

  // The API takes photo addresses for auctions, not files: makers pick from the photos of their pieces.
  const choices = products.flatMap((product) => {
    const shown = productPhotos(product.slug, product.images);
    return (product.images ?? []).flatMap((image, index) => (shown[index] ? [{ image, url: shown[index], name: product.name }] : []));
  });
  const urlOf = (image: string) => choices.find((choice) => choice.image === image)?.url ?? photoUrl(image);
  const toggle = (image: string) => setImages((current) => (current.includes(image) ? current.filter((item) => item !== image) : [...current, image]));

  const form = useForm(
    {
      name: auction?.name ?? '',
      category_id: auction ? String(auction.category.id) : '',
      starting_price: auction ? String(auction.starting_price) : '',
      description: auction?.description ?? '',
      starts_at: auction ? toLocalInput(auction.starts_at) : '',
      ends_at: auction ? toLocalInput(auction.ends_at) : '',
      reserve_price: auction?.reserve_price ? String(auction.reserve_price) : '',
    },
    {
      name: required('Give your piece a name.'),
      category_id: required('Choose a craft.'),
      starting_price: (value) => (Number(value) >= 1 ? undefined : 'Enter a price of at least 1 MAD.'),
      starts_at: required('Choose when it starts.'),
      ends_at: (value, all) => (value && value > all.starts_at ? undefined : 'Choose an end after the start.'),
      reserve_price: (value, all) => (value === '' || Number(value) >= Number(all.starting_price) ? undefined : 'The reserve can’t be lower than the starting price.'),
    },
  );
  const { starts_at, ends_at } = form.values;
  const hours = starts_at && ends_at > starts_at ? Math.round((new Date(ends_at).getTime() - new Date(starts_at).getTime()) / 3_600_000) : 0;

  return (
    <>
      <StudioTitle title={auction ? 'Edit an auction' : 'Create an auction'} back={BACK} />
      <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
        <form
          noValidate
          className="grid gap-6"
          onSubmit={form.submit(async (values) => {
            await save.mutateAsync({
              id: auction?.id,
              body: {
                name: values.name,
                category_id: Number(values.category_id),
                description: values.description || null,
                starting_price: Number(values.starting_price),
                reserve_price: values.reserve_price ? Number(values.reserve_price) : null,
                starts_at: fromLocalInput(values.starts_at),
                ends_at: fromLocalInput(values.ends_at),
                images,
              },
            });
            navigate('/studio/auctions');
          })}
        >
          <fieldset>
            <legend className="mb-2 font-semibold">Photos</legend>
            {choices.length === 0 ? (
              <p className="text-mute">Add a piece with its photos first. You can then use them here.</p>
            ) : (
              <div className="flex max-h-[330px] flex-wrap gap-3 overflow-y-auto p-1">
                {choices.map(({ image, url, name }) => {
                  const chosen = images.includes(image);
                  return (
                    <button key={image} type="button" aria-pressed={chosen} aria-label={`Photo of ${name}`} onClick={() => toggle(image)} className={cx('relative border-2', chosen ? 'border-ink' : 'border-transparent')}>
                      <Photo src={url} alt="" className="aspect-[4/5] w-24" />
                      {chosen && <span className="absolute top-1 right-1 flex size-6 items-center justify-center bg-ink text-white"><Icon name="check" size={16} /></span>}
                    </button>
                  );
                })}
              </div>
            )}
            <p className="mt-2 text-[0.9375rem] text-mute">Choose from the photos of your pieces. The first one you choose is the main photo.</p>
          </fieldset>
          <Field label="Name" maxLength={255} {...form.field('name')} />
          <div className="grid gap-6 md:grid-cols-2">
            <Select label="Craft" {...form.field('category_id')}>
              <option value="">Choose a craft</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </Select>
            <Field label="Starting price in MAD" type="number" min={1} step="0.01" inputMode="decimal" {...form.field('starting_price')} />
          </div>
          <TextArea label="Description" maxLength={5000} hint="Say what makes this piece one of a kind." {...form.field('description')} />
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Starts" type="datetime-local" {...form.field('starts_at')} />
            <Field label="Ends" type="datetime-local" {...form.field('ends_at')} />
          </div>
          <Field label="Reserve price in MAD (optional)" type="number" min={1} step="0.01" inputMode="decimal" hint="If the bids don’t reach it, the piece isn’t sold. Only you see this price." {...form.field('reserve_price')} />
          {form.formError && <Notice tone="error">{form.formError}</Notice>}
          <div className="border-t border-line pt-6">
            <div className="flex flex-wrap gap-3">
              <Button type="submit" busy={form.busy}>{auction ? 'Save changes' : 'Create the auction'}</Button>
              <ButtonLink to="/studio/auctions" look="secondary">Cancel</ButtonLink>
            </div>
            <p className="mt-3.5 text-[0.9375rem] text-mute">You can edit it until it starts.</p>
          </div>
        </form>
        <aside>
          <p className="mb-3 font-semibold">How buyers see it</p>
          <div className="max-w-[300px]">
            <Photo src={images[0] && urlOf(images[0])} alt="" className="aspect-[4/5] w-full" />
            <p className="mt-3.5 font-medium break-words">{form.values.name || 'Name of the piece'}</p>
            <p className="mt-0.5 text-[0.9375rem] text-mute">{store?.name}</p>
            <p className="mt-1.5"><span className="text-mute">From </span><span className="font-semibold">{money(form.values.starting_price || 0)}</span></p>
            <p className="mt-0.5 text-[0.9375rem] text-mute">{hours === 0 ? 'Dates to choose' : `Runs for ${hours < 48 ? plural(hours, 'hour') : plural(Math.round(hours / 24), 'day')}`}</p>
          </div>
        </aside>
      </div>
    </>
  );
}
