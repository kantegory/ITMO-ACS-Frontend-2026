import { ref } from 'vue';

const sessionKey = 'stolik-session';
const session = ref(JSON.parse(sessionStorage.getItem(sessionKey) || 'null'));

export function useSession() {
  function signIn(data) {
    sessionStorage.setItem(sessionKey, JSON.stringify(data));
    session.value = data;
  }

  function signOut() {
    sessionStorage.removeItem(sessionKey);
    session.value = null;
  }

  return { session, signIn, signOut };
}
