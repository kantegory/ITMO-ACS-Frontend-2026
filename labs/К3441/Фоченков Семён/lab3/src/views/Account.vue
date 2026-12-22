<script setup>
import {computed,ref,watch} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {useSession} from '../composables/useSession.js'
const route=useRoute(), router=useRouter()
const {name,login,logout}=useSession()
const alias=ref(''), password=ref(''), error=ref('')
const register=computed(()=>route.path==='/register')
watch(()=>route.path,()=>{password.value='';error.value=''})
async function submit(){
  try {
    await login(register.value?'register':'login',{name:alias.value,password:password.value})
    await router.replace('/')
  } catch(e) {error.value=e.message}
}
async function leave(){
  try {await logout(); await router.replace('/login')}
  catch(e){error.value=e.message}
}
</script>
<template>
  <section class="panel auth">
    <div class="overline">Учебная среда</div>
    <template v-if="route.path==='/profile'">
      <h1>Личный кабинет</h1><p>Псевдоним — {{ name }}</p>
      <RouterLink to="/" class="btn primary me-2">К запускам</RouterLink>
      <button class="btn" @click="leave">Выйти</button>
    </template>
    <template v-else>
      <h1>{{ register?'Регистрация':'Вход' }}</h1>
      <p>Используйте только вымышленные данные.</p>
      <form @submit.prevent="submit">
        <label for="alias">Псевдоним</label>
        <input id="alias" class="form-control" autocomplete="username" v-model="alias" required pattern="[A-Za-z0-9_\-]{3,20}" aria-describedby="hint">
        <small id="hint">От 3 до 20 латинских букв или цифр</small>
        <label for="pass" class="mt-3 d-block">Пароль</label>
        <input id="pass" class="form-control" type="password" :autocomplete="register?'new-password':'current-password'" v-model="password" minlength="8" maxlength="100" required aria-describedby="length">
        <small id="length">Минимум 8 символов</small>
        <button class="btn primary w-100 mt-4 mb-3">{{ register?'Создать аккаунт':'Войти' }}</button>
      </form>
      <RouterLink :to="register?'/login':'/register'">{{ register?'Уже есть аккаунт':'Регистрация' }}</RouterLink>
    </template>
    <div role="alert" v-if="error" class="alertline">{{error}}</div>
  </section>
</template>
