import axios from 'axios';

export const api = axios.create({
    baseURL: '/',
    headers: {Accept: 'application/json'}
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem('rentalAccessToken') || sessionStorage.getItem('rentalAccessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(response => response, error => {
    const message = error.response?.data;
    const translations = {
        'Cannot find user': 'Неверная почта или пароль.',
        'Incorrect password': 'Неверная почта или пароль.',
        'Email already exists': 'Этот адрес уже зарегистрирован.'
    };
    if (error.response?.status === 401) {
        localStorage.removeItem('rentalAccessToken');
        sessionStorage.removeItem('rentalAccessToken');
        window.dispatchEvent(new Event('rental-auth-expired'));
    }
    error.userMessage = translations[message]
        || (error.response?.status === 404 && /^\/properties\/\d+$/.test(error.config?.url || '') ? 'Объект не найден.' : null)
        || (typeof message === 'string' ? message : 'Сервер недоступен. Попробуйте ещё раз.');
    return Promise.reject(error);
});

export function getErrorMessage(error) {
    return error.userMessage || 'Не удалось выполнить запрос. Попробуйте ещё раз.';
}
