import type { Money } from '@/api/types';

const amount = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const amountCents = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 177 → "177 MAD", 470.98 → "470.98 MAD". */
export function money(value: Money) {
  const number = Number(value);
  return `${(Number.isInteger(number) ? amount : amountCents).format(number)} MAD`;
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const moment = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDay = (iso: string | null) => (iso ? day.format(new Date(iso)) : '');
export const formatMoment = (iso: string) => moment.format(new Date(iso));

/** Time left as "00:42:17", or "2 days 04:10:00" beyond a day. */
export function countdown(endsAt: string, now: number) {
  const seconds = Math.max(0, Math.floor((new Date(endsAt).getTime() - now) / 1000));
  const days = Math.floor(seconds / 86_400);
  const clock = [Math.floor((seconds % 86_400) / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
  return days > 0 ? `${plural(days, 'day')} ${clock}` : clock;
}
