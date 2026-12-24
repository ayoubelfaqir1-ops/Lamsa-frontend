import type { OrderStatus } from '@/api/types';
import { cx } from '@/lib/cx';
import { ORDER_STEPS } from './status';

export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') return <p className="bg-photo px-4 py-3">This order is cancelled.</p>;
  const reached = ORDER_STEPS.findIndex((step) => step.status === status);
  return (
    <ol className="grid grid-cols-4 gap-1.5">
      {ORDER_STEPS.map((step, index) => (
        <li key={step.status} aria-current={index === reached ? 'step' : undefined} className={cx('border-t-4 pt-2 text-[0.9375rem] leading-snug', index <= reached ? 'border-ink' : 'border-line text-mute', index === reached && 'font-semibold')}>
          {step.buyer}
        </li>
      ))}
    </ol>
  );
}
