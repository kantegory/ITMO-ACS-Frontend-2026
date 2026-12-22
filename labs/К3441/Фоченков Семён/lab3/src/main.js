import {createApp} from 'vue'
import {createRouter,createWebHashHistory} from 'vue-router'
import 'bootstrap/dist/css/bootstrap.min.css'
import '../../shared/style.css'
import App from './App.vue'
import Account from './views/Account.vue'
import Catalog from './views/Catalog.vue'
import {useSession} from './composables/useSession.js'

const router = createRouter({
  history:createWebHashHistory(),
  routes:[
    {path:'/',component:Catalog},
    ...['login','register','profile'].map(page=>({path:'/'+page,component:Account})),
    {path:'/:any(.*)*',redirect:'/'}
  ]
})
const {name, restore} = useSession()
const ready = restore()
router.beforeEach(async to=>{
  await ready
  if (!name.value && !['/login','/register'].includes(to.path)) return '/login'
})
createApp(App).use(router).mount('#app')
