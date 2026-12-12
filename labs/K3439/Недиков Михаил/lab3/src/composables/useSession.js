import { readonly, shallowRef } from 'vue';
import { bookingApi } from '../api/booking.js';

const user = shallowRef(undefined);
const sessionError = shallowRef(null);
let lookup;

function ensureSession() {
  if (user.value !== undefined) return Promise.resolve(user.value);
  if (!lookup) {
    sessionError.value = null;
    lookup = bookingApi.currentUser()
      .then(profile => {
        user.value = profile;
        return profile;
      })
      .catch(error => {
        if (error.status === 401) {
          forgetSession();
          return null;
        }
        sessionError.value = error;
        throw error;
      })
      .finally(() => { lookup = null; });
  }
  return lookup;
}

function forgetSession() {
  sessionError.value = null;
  user.value = null;
}

async function signIn(credentials, register) {
  const request = register ? bookingApi.register : bookingApi.login;
  user.value = await request(credentials);
  sessionError.value = null;
}

async function signOut() {
  await bookingApi.logout();
  forgetSession();
}

export function useSession() {
  return {
    user: readonly(user),
    sessionError: readonly(sessionError),
    ensureSession,
    forgetSession,
    signIn,
    signOut,
  };
}
