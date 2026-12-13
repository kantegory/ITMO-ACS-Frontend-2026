import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './stores'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import './assets/main.css'

createApp(App).use(store).use(router).mount('#app')
