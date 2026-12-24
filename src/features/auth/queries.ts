import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { api } from '@/api/client';
import type { components } from '@/api/schema';
import type { User } from '@/api/types';
import { session } from '@/lib/session';

type RegisterBody = components['schemas']['RegisterRequest'];
interface SignedIn {
  access_token: string;
  user: User;
}

/** Everything under the "me" key belongs to the signed-in person and is dropped at log out. */
export const meKeys = { all: ['me'] as const, user: ['me', 'user'] as const };

export function useAuth() {
  const token = useSyncExternalStore(session.subscribe, session.get);
  const query = useQuery({
    queryKey: meKeys.user,
    queryFn: async ({ signal }) => (await api<{ user: User }>('/auth/me', { signal })).user,
    enabled: token !== null,
    staleTime: 5 * 60_000,
  });
  return {
    user: token ? (query.data ?? null) : null,
    isSignedIn: token !== null,
    isLoading: token !== null && query.isPending,
    error: query.error,
    refetch: query.refetch,
  };
}

function useSignIn<TBody>(path: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: TBody) => api<SignedIn>(path, { method: 'POST', body }),
    onSuccess: ({ access_token, user }) => {
      client.setQueryData(meKeys.user, user);
      session.set(access_token);
    },
  });
}

export const useLogin = () => useSignIn<{ email: string; password: string }>('/auth/login');
export const useGoogleLogin = () => useSignIn<{ id_token: string }>('/auth/google');

export function useRegister() {
  return useMutation({
    mutationFn: (body: RegisterBody) => api<{ message: string; user: User }>('/auth/register', { method: 'POST', body }),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    // Leave this device even when the API can't be reached.
    onSettled: () => session.set(null),
  });
}
