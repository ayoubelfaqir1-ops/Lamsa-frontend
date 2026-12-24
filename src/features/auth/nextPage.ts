import type { User } from '@/api/types';

/** Where to go after log in. Only paths inside the app are followed. */
export function nextPage(next: string | null, user: User) {
  if (next && /^\/(?![/\\])/.test(next)) return next;
  return user.role === 'artisan' ? '/studio' : '/';
}
