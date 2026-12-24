import { useEffect } from 'react';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Lamsa` : 'Lamsa, handmade by Moroccan artisans';
  }, [title]);
}
