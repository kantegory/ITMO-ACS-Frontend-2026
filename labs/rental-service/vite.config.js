import {defineConfig} from 'vite';
import vue from '@vitejs/plugin-vue';

const apiTarget = process.env.VITE_API_TARGET || 'http://127.0.0.1:3000';

export default defineConfig({
    plugins: [vue()],
    server: {
        port: Number(process.env.VITE_PORT || 5173),
        strictPort: Boolean(process.env.VITE_PORT),
        proxy: {
            '/properties': apiTarget,
            '/login': apiTarget,
            '/register': apiTarget,
            '/me': apiTarget,
            '/rentals': apiTarget,
            '/deals': apiTarget,
            '/messages': apiTarget
        }
    }
});
