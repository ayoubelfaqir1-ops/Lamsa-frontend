import { describe, expect, it } from 'vitest';
import type { User } from '@/api/types';
import { nextPage } from './auth/nextPage';
import { readFilters } from './catalog/shopFilters';
import { joinAddress } from './checkout/address';
import { toBlocks } from './content/toBlocks';
import { salesByMonth } from './studio/sales';
import { fromLocalInput, toLocalInput } from './studio/localTime';

describe('nextPage', () => {
  const buyer = { role: 'buyer' } as User;
  it('goes back to the page that asked for a log in', () => expect(nextPage('/checkout', buyer)).toBe('/checkout'));
  it.each(['https://evil.example', '//evil.example', '/\\evil.example'])('never leaves the site for %s', (next) => expect(nextPage(next, buyer)).toBe('/'));
  it('opens the studio for makers', () => expect(nextPage(null, { role: 'artisan' } as User)).toBe('/studio'));
});

it('ignores shop filters it does not know', () => {
  expect(readFilters(new URLSearchParams('category=pottery&sort=drop-table&price=free&page=-3'))).toMatchObject({ category: 'pottery', sort: undefined, min_price: undefined });
});

it('joins the delivery address in one line and skips what is empty', () => {
  expect(joinAddress({ name: 'Sara', phone: '0612345678', street: '12 rue Ibn Battouta', city: ' Rabat ', postcode: '' })).toBe('Sara, 12 rue Ibn Battouta, Rabat, 0612345678');
});

describe('toBlocks', () => {
  it('reads Markdown', () => expect(toBlocks('## Returns\n\nWithin 14 days.')).toEqual([{ heading: true, text: 'Returns' }, { heading: false, text: 'Within 14 days.' }]));
  it('keeps the text of HTML and never the code', () => expect(toBlocks('<h2>Hi</h2><p>Text<img src=x onerror=alert(1)></p><script>alert(1)</script>')).toEqual([{ heading: true, text: 'Hi' }, { heading: false, text: 'Text' }]));
});

it('adds up six months of sales without the cancelled orders', () => {
  const months = salesByMonth(
    [
      { status: 'delivered', created_at: '2026-12-02T10:00:00Z', total_amount: 100 },
      { status: 'cancelled', created_at: '2026-12-03T10:00:00Z', total_amount: 900 },
      { status: 'shipped', created_at: '2026-11-15T10:00:00Z', total_amount: 50 },
    ],
    new Date('2026-12-24T12:00:00Z'),
  );
  expect(months).toHaveLength(6);
  expect(months.slice(-2)).toMatchObject([{ total: 50 }, { total: 100 }]);
});

it('keeps an auction time the same through the form', () => {
  expect(fromLocalInput(toLocalInput('2027-01-10T10:00:00.000Z'))).toBe('2027-01-10T10:00:00.000Z');
});
