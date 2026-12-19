<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getProfile, updateProfile, deleteProfile } from '../api'
import { useAuth } from '../composables/useAuth'
import { useRequest } from '../composables/useRequest'
import FormField from '../components/FormField.vue'
import AppIcon from '../components/AppIcon.vue'

const router = useRouter()
const { clearSession } = useAuth()
const { run, busy, error } = useRequest()
const user = ref(null)
const saved = ref(false)

function request(action) {
  saved.value = false
  return run(async () => {
    try {
      await action()
    } catch (err) {
      if (err.status !== 401) throw err
      clearSession()
      await router.replace('/login')
    }
  })
}
function load() {
  request(async () => { user.value = await getProfile() })
}
onMounted(load)

function save() {
  request(async () => {
    const { name, phone } = user.value
    user.value = await updateProfile({ name: name.trim(), phone: (phone || '').trim() })
    saved.value = true
  })
}
function remove() {
  if (!confirm('Удалить аккаунт?')) return
  request(async () => {
    await deleteProfile()
    clearSession()
    await router.replace('/')
  })
}
</script>

<template>
  <section class="mx-auto" style="max-width: 540px">
    <h1 class="h2 mb-4">Личный кабинет</h1>
    <p v-if="error" role="alert" class="alert alert-danger">{{ error }}</p>
    <p v-if="saved" role="status" class="alert alert-success">Данные сохранены</p>
    <form v-if="user" id="profile-form" @submit.prevent="save" @input="saved = false">
      <p>Email: <strong id="profile-email">{{ user.email }}</strong></p>
      <fieldset :disabled="busy">
        <FormField id="profile-name" v-model="user.name" label="Имя" autocomplete="name"
          :error="user.name.trim() ? '' : 'Введите имя'" />
        <FormField id="profile-phone" v-model="user.phone" label="Телефон (необязательно)" type="tel" autocomplete="tel" optional />
        <div class="d-flex gap-2 flex-wrap">
          <button type="submit" class="btn btn-primary" :disabled="!user.name.trim()"><AppIcon name="download" /> Сохранить</button>
          <button type="button" class="btn btn-outline-danger" id="delete-account-btn" @click="remove">
            <AppIcon name="delete" /> Удалить аккаунт
          </button>
        </div>
      </fieldset>
    </form>
    <p v-else-if="busy" role="status">Загрузка...</p>
    <button v-else class="btn btn-primary" @click="load">Повторить</button>
  </section>
</template>
