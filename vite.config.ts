import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET;
  const proxy = target
    ? Object.fromEntries(
        ['/api', '/broadcasting'].map((path) => [path, { target, changeOrigin: true, secure: true }]),
      )
    : undefined;

  return {
    plugins: [react(), tailwindcss()],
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
