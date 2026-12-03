import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import '@/assets/main.css'

import App from '@/App.vue'
import pinia from '@/stores'
import router from '@/router'

const app = createApp(App)

app.use(pinia)
app.use(router)

app.mount('#app')
