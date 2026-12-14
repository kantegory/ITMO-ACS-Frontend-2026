import { computed, ref } from "vue";
import { login, register } from "../services/api";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("careerly-user") || "null");
  } catch {
    localStorage.removeItem("careerly-user");
    return null;
  }
}

const user = ref(readStoredUser());
const token = ref(localStorage.getItem("careerly-token"));

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(token.value && user.value));

  function persistSession(result) {
    token.value = result.accessToken;
    user.value = result.user;
    localStorage.setItem("careerly-token", result.accessToken);
    localStorage.setItem("careerly-user", JSON.stringify(result.user));
    return result.user;
  }

  async function signIn(credentials) {
    const result = await login(credentials);
    return persistSession(result);
  }

  async function signUp(details) {
    const result = await register(details);
    return persistSession(result);
  }

  function signOut() {
    user.value = null;
    token.value = null;
    localStorage.removeItem("careerly-token");
    localStorage.removeItem("careerly-user");
  }

  return { user, isAuthenticated, signIn, signUp, signOut };
}
