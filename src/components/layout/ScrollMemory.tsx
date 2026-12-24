import { ScrollRestoration } from 'react-router';

/**
 * New pages open at the top, and "back" returns to where you were.
 * The first page of every visit has the key "default", so it is remembered by its address:
 * otherwise a page would open at the scroll position of the previous one.
 */
export function ScrollMemory() {
  return <ScrollRestoration getKey={(location) => (location.key === 'default' ? location.pathname : location.key)} />;
}
