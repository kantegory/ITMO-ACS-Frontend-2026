<script setup>
import { nextTick, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { errorMessage } from "../api.js";
import { useAuth } from "../composables/useAuth.js";
import { useRequest } from "../composables/useRequest.js";

const props = defineProps({ service: { type: Object, required: true } });
defineEmits(["close"]);

const router = useRouter();
const { signedIn, authorizedRequest } = useAuth();
const { pending, error, run } = useRequest();
const dialog = ref(null);
const guest = ref(null);
const description = ref("");

onMounted(() => dialog.value.showModal());

function cancel(event) {
    if (pending.value) event.preventDefault();
}

async function send() {
    if (pending.value || !signedIn.value) return;

    const response = await run(signal => authorizedRequest({
        method: "POST",
        url: "/requests",
        data: { serviceId: props.service.id, description: description.value.trim() },
        signal
    }));

    if (response) {
        await router.push({ name: "profile" });
    } else if (error.value?.response?.status === 401) {
        await nextTick();
        guest.value?.querySelector("a")?.focus();
    }
}
</script>

<template>
    <dialog
        ref="dialog"
        class="border rounded p-3"
        aria-labelledby="request-title"
        aria-describedby="request-service"
        @cancel="cancel"
        @close="$emit('close')"
    >
        <h2 class="h5" id="request-title">Заявка на услугу</h2>
        <p id="request-service">{{ service.name }} — {{ service.company }}</p>
        <p v-if="error" class="alert alert-danger" role="alert">
            {{ errorMessage(error, "Не удалось создать заявку. Попробуйте ещё раз.") }}
        </p>
        <form v-if="signedIn" @submit.prevent="send">
            <label for="description" class="form-label">Комментарий</label>
            <textarea id="description" v-model="description" class="form-control mb-3"
                rows="3" maxlength="2048" :disabled="pending" autofocus></textarea>
            <button class="btn btn-primary" type="submit" :disabled="pending">Отправить</button>
        </form>
        <p v-else ref="guest"><RouterLink :to="{ name: 'login' }">Войдите</RouterLink>, чтобы отправить заявку.</p>
        <form method="dialog" class="mt-2">
            <button class="btn btn-outline-secondary" type="submit" :disabled="pending">Закрыть</button>
        </form>
    </dialog>
</template>
