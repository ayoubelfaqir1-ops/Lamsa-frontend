import type { RouteObject } from 'react-router';

export const authRoutes: RouteObject[] = [
  { path: 'login', lazy: async () => ({ Component: (await import('./LoginPage')).LoginPage }) },
  { path: 'signup', lazy: async () => ({ Component: (await import('./SignUpPage')).SignUpPage }) },
  { path: 'join', lazy: async () => ({ Component: (await import('./JoinPage')).JoinPage }) },
  { path: 'check-email', lazy: async () => ({ Component: (await import('./EmailPages')).CheckEmailPage }) },
  { path: 'email-confirmed', lazy: async () => ({ Component: (await import('./EmailPages')).EmailConfirmedPage }) },
];
