import { createApp } from 'vue';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import App from './App.vue';
import router from './router.js';

const app = createApp(App).use(router);
router.isReady().then(() => app.mount('#app'));
