import type { ReactNode } from 'react';
import { ApiError } from '@/api/client';
import { cx } from '@/lib/cx';
import { Button } from './Button';

/** Small label for an order, a bid or a piece. `alert` uses the accent, `quiet` the light grey. */
export function Tag({ tone = 'quiet', children }: { tone?: 'solid' | 'alert' | 'quiet'; children: ReactNode }) {
  const tones = { solid: 'bg-ink text-white', alert: 'bg-clay text-white', quiet: 'bg-soft text-ink' };
  return <span className={cx('inline-block px-2.5 py-1 text-[0.9375rem] font-semibold whitespace-nowrap', tones[tone])}>{children}</span>;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('bg-photo px-4 py-3', tone === 'error' && 'text-clay')}>
      {children}
    </div>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <p role="status" className="py-20 text-center text-mute">
      {label}…
    </p>
  );
}

export function LoadError({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-5 py-20 text-center">
      <p className="max-w-md">{error instanceof ApiError ? error.message : 'Something went wrong. Try again.'}</p>
      {retry && <Button look="secondary" onClick={retry}>Try again</Button>}
    </div>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-6 py-12 text-center">
      <p className="text-[1.0625rem]">{children}</p>
      {action}
    </div>
  );
}
