import { createApp } from 'vue';
import 'bootstrap/dist/css/bootstrap.min.css';
import App from './App.vue';
import router from './router.js';
import './style.css';

const app = createApp(App).use(router);
router.isReady().then(() => app.mount('#app'));
