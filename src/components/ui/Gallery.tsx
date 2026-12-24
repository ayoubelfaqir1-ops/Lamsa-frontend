import { useState } from 'react';
import { cx } from '@/lib/cx';
import { Photo } from './Photo';

export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const main = photos[index] ?? photos[0];
  if (photos.length < 2) return <Photo src={main} alt={name} className="aspect-square w-full" />;
  return (
    <div className="flex flex-col-reverse gap-3 md:grid md:grid-cols-[88px_1fr] md:gap-4">
      <div className="flex gap-3 md:flex-col">
        {photos.map((photo, position) => (
          <button
            key={photo}
            type="button"
            aria-label={`Photo ${position + 1} of ${photos.length}`}
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            className={cx('w-[78px] border-2 md:w-full', position === index ? 'border-ink' : 'border-transparent')}
          >
            <Photo src={photo} alt="" className="aspect-square w-full" />
          </button>
        ))}
      </div>
      <Photo src={main} alt={name} className="aspect-square w-full" />
    </div>
  );
}
