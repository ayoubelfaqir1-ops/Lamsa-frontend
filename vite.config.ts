import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** The picture LinkedIn and others show with a link. They need its full address, which Vercel gives at build time. */
function sharePicture(site: string | undefined): Plugin {
  return {
    name: 'share-picture',
    transformIndexHtml: () =>
      site
        ? [
            { tag: 'meta', attrs: { property: 'og:url', content: site }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image', content: `${site}/brand/share.png` }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '627' }, injectTo: 'head' },
          ]
        : [],
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET;
  const proxy = target
    ? Object.fromEntries(
        ['/api', '/broadcasting'].map((path) => [path, { target, changeOrigin: true, secure: true }]),
      )
    : undefined;

  const site = env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);

  return {
    plugins: [react(), tailwindcss(), sharePicture(site)],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { port: 5173, strictPort: true, proxy },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      css: false,
      env: { VITE_API_URL: 'http://localhost/api/v1', VITE_STORAGE_URL: 'http://localhost/storage' },
    },
  };
});
