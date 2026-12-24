import type { CartLine } from './guestCart';

/** Each workshop sends its own parcel, so the cart and checkout are split by store. */
export function groupByStore(lines: CartLine[]) {
  const groups = new Map<number, { store: CartLine['store']; lines: CartLine[] }>();
  for (const line of lines) {
    const group = groups.get(line.store.id) ?? { store: line.store, lines: [] };
    group.lines.push(line);
    groups.set(line.store.id, group);
  }
  return [...groups.values()];
}
