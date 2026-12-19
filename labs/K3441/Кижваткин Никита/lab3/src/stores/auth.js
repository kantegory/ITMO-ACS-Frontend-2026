import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { authApi } from '@/api';
import { setUnauthorizedHandler, tokenStorage } from '@/api/http';
import router from '@/router';

const USER_KEY = 'tb_user';

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(tokenStorage.get());
  const user = ref(readUser());

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const displayName = computed(() => user.value?.name || user.value?.email || '');

  function setUser(value) {
    const { password, ...safe } = value;
    user.value = safe;
    localStorage.setItem(USER_KEY, JSON.stringify(safe));
  }

  function setSession({ accessToken, user: u }) {
    token.value = accessToken;
    tokenStorage.set(accessToken);
    setUser(u);
  }

  async function login(credentials) {
    setSession(await authApi.login(credentials));
  }

  async function register(payload) {
    setSession(await authApi.register(payload));
  }

  async function refreshUser() {
    setUser(await authApi.getUser());
  }

  async function updateProfile(patch) {
    setUser(await authApi.updateUser(patch));
  }

  function logout() {
    token.value = null;
    user.value = null;
    tokenStorage.clear();
    localStorage.removeItem(USER_KEY);
  }

  setUnauthorizedHandler(() => {
    logout();
    router.push({ name: 'login', query: { next: router.currentRoute.value.fullPath } });
  });

  return {
    token, user, isAuthenticated, displayName, login, register, refreshUser, updateProfile, logout,
  };
});
