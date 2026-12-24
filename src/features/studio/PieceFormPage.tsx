import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFound } from '@/components/layout/ErrorPage';
import type { OwnProduct } from '@/api/types';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Confirm } from '@/components/ui/Confirm';
import { Checkbox, Field, Select, TextArea } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Photo } from '@/components/ui/Photo';
import { LoadError, Loading, Notice } from '@/components/ui/Status';
import { useCategories } from '@/features/catalog/queries';
import { money } from '@/lib/format';
import { productPhotos } from '@/lib/images';
import { required, useForm } from '@/lib/useForm';
import { usePageTitle } from '@/lib/usePageTitle';
import { useDeletePiece, useMyStore, useSavePiece, useWorkshopProducts } from './queries';
import { StudioTitle } from './StudioTitle';
import { usePhotoFiles } from './usePhotoFiles';

const BACK = { to: '/studio/pieces', label: 'Back to pieces' };

export function PieceFormPage() {
  const { id } = useParams();
  const { data, error, isPending, refetch } = useWorkshopProducts();
  usePageTitle(id ? 'Edit a piece' : 'Add a piece');
  if (!id) return <PieceForm />;
  if (isPending) return <Loading />;
  if (error) return <LoadError error={error} retry={refetch} />;
  const product = data.find((item) => item.id === Number(id));
  return product ? <PieceForm key={product.id} product={product} /> : <NotFound />;
}

function PieceForm({ product }: { product?: OwnProduct }) {
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { data: store } = useMyStore();
  const save = useSavePiece();
  const remove = useDeletePiece();
  const photos = usePhotoFiles(5);
  const [publish, setPublish] = useState(product?.is_published ?? true);
  const [photoMissing, setPhotoMissing] = useState(false);
  const [sent, setSent] = useState(false);
  const kept = product ? productPhotos(product.slug, product.images) : [];
  const shown = photos.previews.length > 0 ? photos.previews : kept;

  const form = useForm(
    {
      name: product?.name ?? '',
      category_id: product ? String(product.category_id) : '',
      price: product ? String(Number(product.price)) : '',
      stock: product ? String(product.stock) : '',
      description: product?.description ?? '',
    },
    {
      name: required('Give your piece a name.'),
      category_id: required('Choose a craft.'),
      price: (value) => (value !== '' && Number(value) >= 1 ? undefined : 'Enter a price of at least 1 MAD.'),
      stock: (value) => (/^\d+$/.test(value) ? undefined : 'Enter how many you have.'),
    },
  );

  if (sent) {
    return (
      <>
        <StudioTitle title="Your piece is sent" back={BACK} />
        <p className="reading mb-6 max-w-xl">We check every new piece before it goes online. You can follow it in your pieces.</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/studio/pieces">See my pieces</ButtonLink>
          <Button look="secondary" onClick={() => { form.reset(); photos.clear(); setSent(false); }}>Add another</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <StudioTitle title={product ? 'Edit a piece' : 'Add a piece'} back={BACK} />
      <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
        <form
          noValidate
          className="grid gap-6"
          onSubmit={(event) => {
            const missing = shown.length === 0;
            setPhotoMissing(missing);
            return form.submit(async (values) => {
              if (missing) return;
              const body = new FormData();
              for (const [name, value] of Object.entries(values)) body.set(name, value);
              body.set('is_published', publish ? '1' : '0');
              photos.files.forEach((file) => body.append('images[]', file));
              await save.mutateAsync({ id: product?.id, form: body });
              if (product) navigate('/studio/pieces');
              else setSent(true);
            })(event);
          }}
        >
          <div>
            <p className="mb-2 font-semibold">Photos</p>
            <div className="flex flex-wrap gap-3">
              {shown.map((url, index) => (
                <div key={url} className="relative">
                  <Photo src={url} alt={`Photo ${index + 1}`} className="aspect-[4/5] w-28" />
                  {photos.previews.length > 0 && (
                    <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => photos.remove(index)} className="absolute top-0 right-0 flex size-11 items-center justify-center">
                      <span className="flex size-7 items-center justify-center bg-white"><Icon name="close" size={16} /></span>
                    </button>
                  )}
                </div>
              ))}
              <label className="flex aspect-[4/5] w-28 cursor-pointer items-center justify-center border border-dashed border-field bg-photo p-2 text-center font-semibold focus-within:outline-2 focus-within:outline-offset-3">
                {kept.length > 0 && photos.files.length === 0 ? 'Replace photos' : 'Add photos'}
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { photos.add(event.target.files); setPhotoMissing(false); event.target.value = ''; }} />
              </label>
            </div>
            <p className="mt-2.5 text-[0.9375rem] text-mute">
              JPG, PNG or WebP, up to 5 MB each. Use daylight and a plain background.{kept.length > 0 && ' New photos replace all the current ones.'}
            </p>
            {(photos.problem || photoMissing) && <p role="alert" className="mt-2 text-[0.9375rem] text-clay">{photos.problem || 'Add at least one photo.'}</p>}
          </div>
          <Field label="Name" maxLength={255} {...form.field('name')} />
          <div className="grid gap-6 md:grid-cols-2">
            <Select label="Craft" {...form.field('category_id')}>
              <option value="">Choose a craft</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </Select>
            <Field label="Price in MAD" type="number" min={1} step="0.01" inputMode="decimal" {...form.field('price')} />
          </div>
          <div className="md:w-1/2 md:pr-3"><Field label="How many do you have?" type="number" min={0} step={1} inputMode="numeric" {...form.field('stock')} /></div>
          <TextArea label="Description" hint="How it’s made, its size, and how to use and care for it." {...form.field('description')} />
          <Checkbox label={product && product.status !== 'pending' ? 'Show it in the shop' : 'Put it online as soon as it’s approved'} checked={publish} onChange={(event) => setPublish(event.target.checked)} />
          {form.formError && <Notice tone="error">{form.formError}</Notice>}
          <div className="flex flex-wrap gap-3 border-t border-line pt-6">
            <Button type="submit" busy={form.busy}>{product ? 'Save changes' : 'Send for review'}</Button>
            <ButtonLink to="/studio/pieces" look="secondary">Cancel</ButtonLink>
          </div>
          {product && (
            <Confirm label="Delete this piece" question={`Delete ${product.name}? This can’t be undone.`} yes="Yes, delete it" busy={remove.isPending} onConfirm={() => remove.mutate(product.id, { onSuccess: () => navigate('/studio/pieces') })} />
          )}
          {remove.error && <Notice tone="error">We couldn’t delete it. Try again.</Notice>}
        </form>
        <aside>
          <p className="mb-3 font-semibold">How buyers see it</p>
          <div className="max-w-[300px]">
            <Photo src={shown[0]} alt="" className="aspect-[4/5] w-full" />
            <p className="mt-3.5 font-medium break-words">{form.values.name || 'Name of the piece'}</p>
            <p className="mt-0.5 text-[0.9375rem] text-mute">{store?.name}</p>
            <p className="mt-1.5 font-semibold">{money(form.values.price || 0)}</p>
          </div>
        </aside>
      </div>
    </>
  );
}
