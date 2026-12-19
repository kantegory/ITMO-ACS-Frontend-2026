<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import ThemeMenu from './ThemeMenu.vue'
import AppIcon from './AppIcon.vue'

const { signedIn, signOut } = useAuth()
const router = useRouter()
const route = useRoute()
const open = ref(false)
watch(() => route.path, () => { open.value = false })
async function logout() {
  open.value = false
  await signOut()
  router.replace('/')
}
</script>

<template>
  <header id="navbar">
    <nav class="navbar navbar-expand-md navbar-dark bg-dark" aria-label="Главное меню">
      <div class="container">
        <RouterLink class="navbar-brand" to="/"><AppIcon name="carpet" /> CarpetShop</RouterLink>
        <button class="navbar-toggler" aria-controls="menu" :aria-expanded="open"
          aria-label="Открыть или закрыть меню" @click="open = !open">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div id="menu" class="collapse navbar-collapse" :class="{show: open}">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item"><RouterLink to="/" class="nav-link" exact-active-class="active">Каталог</RouterLink></li>
            <template v-if="signedIn">
              <li><RouterLink to="/profile" class="nav-link" active-class="active">Личный кабинет</RouterLink></li>
              <li><button class="nav-link" id="logout-link" @click="logout">Выйти</button></li>
            </template>
            <template v-else>
              <li><RouterLink to="/login" class="nav-link" active-class="active">Вход</RouterLink></li>
              <li><RouterLink to="/register" class="nav-link" active-class="active">Регистрация</RouterLink></li>
            </template>
            <ThemeMenu />
          </ul>
        </div>
      </div>
    </nav>
  </header>
</template>
