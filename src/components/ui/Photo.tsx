import { useState, type ImgHTMLAttributes } from 'react';
import { cx } from '@/lib/cx';

/** A photo on the shop grey. Shows the fingerprint when there is no photo, or when it can't load. */
export function Photo({ src, alt, className, ...rest }: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string | null; alt: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (!src || broken === src) {
    return (
      <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className={cx('flex items-center justify-center bg-photo', className)}>
        <img src="/brand/mark-black.svg" alt="" className="w-1/4 max-w-20 opacity-20" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" {...rest} onError={() => setBroken(src)} className={cx('bg-photo object-cover', className)} />;
}
