import { readonly, ref } from "vue";
import { api } from "../services/api";

const user = ref(null);
let restoring;
function logout() {
  localStorage.removeItem("finderjobs-token");
  user.value = null;
}
async function restore() {
  if (!localStorage.getItem("finderjobs-token") || user.value) return;
  restoring ||= api
    .get("/me")
    .then(({ data }) => {
      user.value = data;
    })
    .catch((error) => {
      if ([401, 403].includes(error.response?.status)) logout();
      else throw error;
    })
    .finally(() => {
      restoring = null;
    });
  await restoring;
}
async function authenticate(payload, register = false) {
  const { data } = await api.post(register ? "/register" : "/login", payload);
  localStorage.setItem("finderjobs-token", data.accessToken);
  user.value = data.user;
}
export function useAuth() {
  return { user: readonly(user), restore, authenticate, logout };
}
