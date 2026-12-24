import type { RouteObject } from 'react-router';

export const makerRoutes: RouteObject[] = [
  { path: 'makers', lazy: async () => ({ Component: (await import('./MakersPage')).MakersPage }) },
  { path: 'makers/:slug', lazy: async () => ({ Component: (await import('./MakerPage')).MakerPage }) },
  { path: 'mission', lazy: async () => ({ Component: (await import('@/features/content/MissionPage')).MissionPage }) },
  { path: 'pages/:slug', lazy: async () => ({ Component: (await import('@/features/content/ContentPage')).ContentPage }) },
];
