/** The cart of a visitor who hasn't logged in. It lives in this browser until log in. */
export interface CartLine {
  productId: number;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  store: { id: number; name: string };
  available: boolean;
}

const KEY = 'lamsa.cart';
const MAX = 100;
const listeners = new Set<() => void>();
let lines: CartLine[] = load();

function load(): CartLine[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function save(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // The cart then lasts until the tab closes.
  }
  listeners.forEach((listener) => listener());
}

const clamp = (quantity: number, stock: number) => Math.max(1, Math.min(quantity, stock, MAX));

export const guestCart = {
  get: () => lines,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  add(line: CartLine) {
    const existing = lines.find((item) => item.productId === line.productId);
    save(
      existing
        ? lines.map((item) =>
            item === existing ? { ...line, quantity: clamp(existing.quantity + line.quantity, line.stock) } : item,
          )
        : [...lines, { ...line, quantity: clamp(line.quantity, line.stock) }],
    );
  },
  setQuantity(productId: number, quantity: number) {
    save(lines.map((item) => (item.productId === productId ? { ...item, quantity: clamp(quantity, item.stock) } : item)));
  },
  remove(productId: number) {
    save(lines.filter((item) => item.productId !== productId));
  },
  clear: () => save([]),
};
