<script setup>
import { ref } from 'vue'
import { api } from '../api.js'
import { useAction } from '../composables/useAction.js'
import { saveSession, session } from '../session.js'

const props = defineProps({ user: { type: Object, required: true } })
const emit = defineEmits(['updated'])
const dialog = ref()
const name = ref('')
const bio = ref('')
const { error, pending, run } = useAction()

function open() {
  name.value = props.user.name
  bio.value = props.user.bio || ''
  error.value = ''
  dialog.value.showModal()
}

async function submit() {
  const current = session.value
  if (!current) return
  const done = await run(async () => {
    const user = await api('/me', { method: 'PATCH', body: { name: name.value, bio: bio.value } })
    if (session.value?.accessToken === current.accessToken) saveSession({ ...current, user })
  })
  if (done && dialog.value) {
    dialog.value.close()
    emit('updated')
  }
}
</script>

<template>
  <button class="btn btn-outline-secondary btn-sm" type="button" @click="open">Редактировать профиль</button>
  <dialog ref="dialog" class="profile-dialog" aria-labelledby="profile-dialog-title"
    @cancel="pending && $event.preventDefault()">
    <h2 id="profile-dialog-title">Редактировать профиль</h2>
    <form @submit.prevent="submit">
      <label for="profile-name" class="form-label">Имя</label>
      <input id="profile-name" v-model="name" class="form-control mb-3" minlength="2" maxlength="60" autocomplete="name" required autofocus>
      <label for="profile-bio" class="form-label">О себе</label>
      <textarea id="profile-bio" v-model="bio" class="form-control mb-3" maxlength="500" rows="4"></textarea>
      <p class="form-error" role="alert">{{ error }}</p>
      <div class="actions">
        <button class="btn btn-secondary btn-sm" type="submit" :disabled="pending">Сохранить изменения</button>
        <button class="btn btn-outline-secondary btn-sm" type="button" :disabled="pending" @click="dialog.close()">Отмена</button>
      </div>
    </form>
  </dialog>
</template>
