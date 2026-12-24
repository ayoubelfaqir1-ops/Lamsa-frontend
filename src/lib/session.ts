/** Keeps the Sanctum token and tells the app when it changes. */
const KEY = 'lamsa.token';
const listeners = new Set<() => void>();

let token = read();

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export const session = {
  get: () => token,
  set(next: string | null) {
    token = next;
    try {
      if (next) localStorage.setItem(KEY, next);
      else localStorage.removeItem(KEY);
    } catch {
      // Private windows can refuse storage: the session then lasts until the tab closes.
    }
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
