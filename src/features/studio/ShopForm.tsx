import { useState } from 'react';
import type { Store } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Field, TextArea } from '@/components/ui/Field';
import { Photo } from '@/components/ui/Photo';
import { Notice } from '@/components/ui/Status';
import { storePhoto } from '@/lib/images';
import { useForm } from '@/lib/useForm';
import { useRemoveLogo, useSaveStore } from './queries';
import { usePhotoFiles } from './usePhotoFiles';

/** Creates the shop the first time, then edits it. */
export function ShopForm({ store }: { store: Store | null }) {
  const save = useSaveStore();
  const removeLogo = useRemoveLogo();
  const logo = usePhotoFiles(2, false);
  const [saved, setSaved] = useState(false);
  const form = useForm(
    { name: store?.name ?? '', description: store?.description ?? '' },
    { name: (value) => (value.trim().length >= 3 ? undefined : 'Use between 3 and 100 characters.') },
  );
  const photo = logo.previews[0] ?? (store && storePhoto(store.slug, store.logo_url));

  return (
    <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
      <form
        noValidate
        className="grid gap-6"
        onChange={() => setSaved(false)}
        onSubmit={form.submit(async (values) => {
          const body = new FormData();
          body.set('name', values.name.trim());
          body.set('description', values.description);
          if (logo.files[0]) body.set('logo', logo.files[0]);
          await save.mutateAsync({ exists: store !== null, form: body });
          logo.clear();
          setSaved(true);
        })}
      >
        <div>
          <p className="mb-2 font-semibold">Photo or logo</p>
          <div className="flex items-center gap-5">
            <Photo src={photo} alt="" className="size-28 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <label className="inline-flex min-h-11 cursor-pointer items-center border border-ink px-[18px] font-semibold focus-within:outline-2 focus-within:outline-offset-3 hover:bg-photo">
                  {photo ? 'Change photo' : 'Add a photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { logo.add(event.target.files); event.target.value = ''; }} />
                </label>
                {store?.logo_url && logo.files.length === 0 && (
                  <button type="button" className="link-caps min-h-11" disabled={removeLogo.isPending} onClick={() => removeLogo.mutate(undefined)}>Remove</button>
                )}
              </div>
              <p className="mt-2 text-[0.9375rem] text-mute">JPG, PNG or WebP, up to 2 MB.</p>
              {logo.problem && <p role="alert" className="mt-1 text-[0.9375rem] text-clay">{logo.problem}</p>}
            </div>
          </div>
        </div>
        <Field label="Shop name" maxLength={100} {...form.field('name')} />
        <TextArea label="Description" maxLength={1000} hint={`${1000 - form.values.description.length} characters left.`} {...form.field('description')} />
        {form.formError && <Notice tone="error">{form.formError}</Notice>}
        <div className="flex flex-wrap items-center gap-5 border-t border-line pt-6">
          <Button type="submit" busy={form.busy}>{store ? 'Save changes' : 'Open my shop'}</Button>
          {saved && <p role="status" className="font-semibold">Saved.</p>}
        </div>
      </form>
      <aside>
        <p className="mb-3 font-semibold">How buyers see it</p>
        <div className="border border-line">
          <Photo src={photo} alt="" className="aspect-[5/4] w-full" />
          <div className="p-5">
            <p className="title text-xl leading-tight break-words">{form.values.name || 'Shop name'}</p>
            <p className="mt-3 leading-relaxed break-words">{form.values.description}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
