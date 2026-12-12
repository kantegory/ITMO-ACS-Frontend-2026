import { computed, ref } from "vue";
import { api } from "../api.js";

const tokenKey = "sangel-lab3-token";
const token = ref(sessionStorage.getItem(tokenKey));
const signedIn = computed(() => Boolean(token.value));

function signIn(accessToken) {
    sessionStorage.setItem(tokenKey, accessToken);
    token.value = accessToken;
}

function signOut() {
    sessionStorage.removeItem(tokenKey);
    token.value = null;
}

async function authorizedRequest(config) {
    const accessToken = token.value;
    try {
        return await api.request({
            ...config,
            headers: { Authorization: "Bearer " + accessToken }
        });
    } catch (error) {
        if (error.response?.status === 401 && token.value === accessToken) signOut();
        throw error;
    }
}

export function useAuth() {
    return { signedIn, signIn, signOut, authorizedRequest };
}
