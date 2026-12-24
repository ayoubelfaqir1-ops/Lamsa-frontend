import { describe, expect, it } from 'vitest';
import { countdown, money, plural } from './format';

describe('money', () => {
  it('drops the cents of a round price and keeps them otherwise', () => {
    expect(money('177.00')).toBe('177 MAD');
    expect(money(470.98)).toBe('470.98 MAD');
    expect(money(12500)).toBe('12,500 MAD');
  });
});

describe('plural', () => {
  it('matches the word to the count', () => {
    expect(plural(1, 'piece')).toBe('1 piece');
    expect(plural(0, 'piece')).toBe('0 pieces');
  });
});

describe('countdown', () => {
  const now = Date.parse('2026-12-24T12:00:00Z');
  it('shows hours, minutes and seconds', () => expect(countdown('2026-12-24T13:02:03Z', now)).toBe('01:02:03'));
  it('adds the days when there are any', () => expect(countdown('2026-12-26T12:00:05Z', now)).toBe('2 days 00:00:05'));
  it('never goes below zero', () => expect(countdown('2026-12-24T11:00:00Z', now)).toBe('00:00:00'));
});
