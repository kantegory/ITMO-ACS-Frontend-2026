import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createNotesPinia } from './stores'
import 'bootstrap/dist/css/bootstrap.min.css'
import './main.css'

createApp(App).use(createNotesPinia()).use(router).mount('#app')
