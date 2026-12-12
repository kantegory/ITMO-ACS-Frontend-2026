import { createRequire } from 'node:module';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const require = createRequire(import.meta.url);

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'booking-api',
      configureServer({ middlewares }) {
        middlewares.use(require('./server.cjs'));
      },
    },
  ],
});
