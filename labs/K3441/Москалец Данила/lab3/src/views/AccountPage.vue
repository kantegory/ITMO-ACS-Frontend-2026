<script setup>
import { nextTick, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { api, errorMessage } from "../api.js";
import AppIcon from "../components/AppIcon.vue";
import { useAuth } from "../composables/useAuth.js";
import { useRequest } from "../composables/useRequest.js";

const props = defineProps({ register: Boolean });
const router = useRouter();
const { signIn } = useAuth();
const { pending, error, run } = useRequest();

const form = ref(null);
const fields = reactive({ firstName: "", lastName: "", email: "", password: "" });
const message = ref("");
const invalidField = ref("");

function clearError() {
    message.value = "";
    invalidField.value = "";
}

async function showError(text, field = "") {
    message.value = text;
    invalidField.value = field;
    if (field) {
        await nextTick();
        form.value?.elements.namedItem(field)?.focus();
    }
}

async function submit() {
    if (pending.value) return;
    clearError();

    const data = { email: fields.email.toLowerCase(), password: fields.password };
    if (props.register) {
        data.firstName = fields.firstName.trim();
        data.lastName = fields.lastName.trim();
        if (!data.firstName) return showError("Введите имя.", "firstName");
        if (!data.lastName) return showError("Введите фамилию.", "lastName");
    }

    const endpoint = props.register ? "/register" : "/login";
    const response = await run(signal => api.post(endpoint, data, { signal }));
    if (response?.data?.accessToken) {
        signIn(response.data.accessToken);
        await router.push({ name: "profile" });
    } else if (error.value) {
        const status = error.value.response?.status;
        const reason = error.value.response?.data;
        if (!props.register && (status === 400 || status === 401)) {
            await showError("Проверьте почту и пароль.", "password");
        } else if (reason === "Email already exists") {
            await showError("Эта почта уже зарегистрирована.", "email");
        } else if (status === 409) {
            await showError(errorMessage(error.value, "Регистрация уже выполняется."), "email");
        } else {
            await showError(errorMessage(error.value, "Не удалось выполнить запрос. Попробуйте ещё раз."));
        }
    } else if (response) {
        await showError("Сервер не вернул токен. Попробуйте ещё раз.");
    }
}
</script>

<template>
    <div class="account mx-auto">
        <h1 id="page-title" class="h2 mb-3">{{ register ? "Регистрация" : "Вход" }}</h1>
        <form ref="form" aria-labelledby="page-title" @input="clearError" @submit.prevent="submit">
            <p v-if="message" id="form-error" class="alert alert-danger" role="alert">{{ message }}</p>
            <template v-if="register">
                <div class="mb-3">
                    <label class="form-label" for="first-name">Имя</label>
                    <input id="first-name" v-model="fields.firstName" name="firstName" class="form-control"
                        autocomplete="given-name" maxlength="64" :disabled="pending" required
                        :aria-invalid="invalidField === 'firstName' || undefined"
                        :aria-describedby="invalidField === 'firstName' ? 'form-error' : undefined">
                </div>
                <div class="mb-3">
                    <label class="form-label" for="last-name">Фамилия</label>
                    <input id="last-name" v-model="fields.lastName" name="lastName" class="form-control"
                        autocomplete="family-name" maxlength="64" :disabled="pending" required
                        :aria-invalid="invalidField === 'lastName' || undefined"
                        :aria-describedby="invalidField === 'lastName' ? 'form-error' : undefined">
                </div>
            </template>
            <div class="mb-3">
                <label class="form-label" for="email">Почта</label>
                <input id="email" v-model.trim="fields.email" name="email" class="form-control" type="email"
                    :autocomplete="register ? 'email' : 'username'" maxlength="255" :disabled="pending" required
                    :aria-invalid="invalidField === 'email' || undefined"
                    :aria-describedby="invalidField === 'email' ? 'form-error' : undefined">
            </div>
            <div class="mb-3">
                <label class="form-label" for="password">{{ register ? "Тестовый пароль" : "Пароль" }}</label>
                <input id="password" v-model="fields.password" name="password" class="form-control" type="password"
                    :autocomplete="register ? 'new-password' : 'current-password'" :minlength="register ? 4 : undefined"
                    maxlength="72" :disabled="pending" required :aria-invalid="invalidField === 'password' || undefined"
                    :aria-describedby="invalidField === 'password' ? 'form-error' : register ? 'password-hint' : undefined">
                <div v-if="register" id="password-hint" class="form-text">Минимум 4 символа.</div>
            </div>
            <button class="btn btn-primary" type="submit" :disabled="pending">
                <AppIcon :name="register ? 'register' : 'login'" />{{ register ? "Создать аккаунт" : "Войти" }}
            </button>
        </form>
        <p v-if="register" class="mt-3">Уже есть аккаунт? <RouterLink :to="{ name: 'login' }">Войти</RouterLink></p>
        <template v-else>
            <p class="mt-3 mb-2">Нет аккаунта? <RouterLink :to="{ name: 'register' }">Зарегистрироваться</RouterLink></p>
            <p class="text-body-secondary mb-0">Для примера: vera@example.test, пароль 1234.</p>
        </template>
    </div>
</template>
