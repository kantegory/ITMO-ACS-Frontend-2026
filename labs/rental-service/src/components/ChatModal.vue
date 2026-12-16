<script setup>
import {nextTick, onMounted, onBeforeUnmount, ref, watch} from 'vue';
import {Modal} from 'bootstrap';
import {
  activeChatProperty, chatMessages, chatLoading, chatSending, chatError,
  sendChatMessage, clearChat
} from '../composables/useChat';

const modalElement = ref(null);
const messagesElement = ref(null);
const input = ref('');
let modal;

function renderTime(time) {
  return time.includes('T') ? new Date(time).toLocaleString('ru-RU') : time;
}

watch(activeChatProperty, async property => {
  if (property) {
    await nextTick();
    modal?.show();
  } else {
    modal?.hide();
  }
});

watch(chatMessages, async () => {
  await nextTick();
  if (messagesElement.value) messagesElement.value.scrollTop = messagesElement.value.scrollHeight;
}, {deep: true});

onMounted(() => {
  modal = Modal.getOrCreateInstance(modalElement.value);
  modalElement.value.addEventListener('hidden.bs.modal', clearChat);
  modalElement.value.addEventListener('shown.bs.modal', () => document.getElementById('chat-input')?.focus());
});
onBeforeUnmount(() => modal?.dispose());

async function send() {
  const sent = await sendChatMessage(input.value);
  if (sent) input.value = '';
}
</script>

<template>
  <div ref="modalElement" class="modal fade" tabindex="-1" aria-labelledby="chatModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="h5 modal-title" id="chatModalLabel">Чат — {{ activeChatProperty?.title }}</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Закрыть чат"></button>
        </div>
        <div ref="messagesElement" class="modal-body" role="log" aria-label="Переписка" tabindex="0"
             style="max-height: 60vh; overflow-y: auto">
          <template v-if="chatMessages.length">
            <div v-for="message in chatMessages" :key="message.id" class="mb-3 p-2 rounded"
                 :class="message.from === 'me' ? 'chat-message-own text-end' : 'bg-body-tertiary'">
              <strong>{{ message.from === 'me' ? 'Вы' : message.name }}</strong>
              <p class="mb-1 small">{{ message.text }}</p>
              <small class="text-muted">{{ renderTime(message.time) }}</small>
            </div>
          </template>
          <p v-else-if="!chatLoading && !chatError" class="text-muted text-center py-3">Пока нет сообщений. Напишите
            первым!</p>
        </div>
        <div class="modal-footer">
          <p v-if="chatError" class="form-error text-danger mb-0 w-100" role="alert">{{ chatError }}</p>
          <label for="chat-input" class="visually-hidden">Сообщение арендодателю</label>
          <input id="chat-input" v-model="input" class="form-control" type="text" maxlength="2000"
                 placeholder="Написать сообщение..." @keydown.enter.prevent="send">
          <button class="btn btn-primary" type="button" :disabled="chatSending || !input.trim()" @click="send">
            Отправить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
