import {ref} from 'vue';
import {api} from './useApi';

export const currentUser = ref(null);
let restoring;

export async function restoreSession() {
    if (restoring) return restoring;
    const token = localStorage.getItem('rentalAccessToken') || sessionStorage.getItem('rentalAccessToken');
    if (!token) {
        currentUser.value = null;
        return null;
    }
    restoring = api.get('/me').then(({data}) => (currentUser.value = data)).catch(() => {
        currentUser.value = null;
        return null;
    }).finally(() => {
        restoring = null;
    });
    return restoring;
}

export async function signIn(credentials, remember = false) {
    const {data} = await api.post('/login', credentials);
    saveToken(data.accessToken, remember);
    return restoreSession();
}

export async function signUp(details, remember = false) {
    const {data} = await api.post('/register', details);
    saveToken(data.accessToken, remember);
    return restoreSession();
}

function saveToken(token, remember) {
    localStorage.removeItem('rentalAccessToken');
    sessionStorage.removeItem('rentalAccessToken');
    (remember ? localStorage : sessionStorage).setItem('rentalAccessToken', token);
}

export function signOut() {
    localStorage.removeItem('rentalAccessToken');
    sessionStorage.removeItem('rentalAccessToken');
    currentUser.value = null;
}
