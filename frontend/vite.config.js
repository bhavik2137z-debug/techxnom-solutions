import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // Bundle everything into the server entry so the backend needs no frontend packages.
  ssr: isSsrBuild ? { noExternal: true } : {},
  server: { proxy: { '/api': 'http://localhost:4000', '/uploads': 'http://localhost:4000' } },
}));
