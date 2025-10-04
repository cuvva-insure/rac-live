import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
    host: true
  },
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: 'index.html'
    }
  }
});