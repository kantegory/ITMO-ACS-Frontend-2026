import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const auth = 'http://127.0.0.1:' + (process.env.AUTH_SERVICE_PUBLISHED_PORT || 8081);
const catalog = 'http://127.0.0.1:' + (process.env.CATALOG_SERVICE_PUBLISHED_PORT || 8082);
const booking = 'http://127.0.0.1:' + (process.env.BOOKING_SERVICE_PUBLISHED_PORT || 8083);

// Доступность столика проверяет сервис бронирований, хотя URL начинается с /api/restaurants.
const proxy = {
  '/api/auth': auth,
  '^/api/restaurants/[^/]+/tables/[^/]+/availability': booking,
  '/api/restaurants': catalog,
  '/api/bookings': booking,
  '/api/me/bookings': booking,
};

export default defineConfig({
  plugins: [vue()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true, proxy },
});
