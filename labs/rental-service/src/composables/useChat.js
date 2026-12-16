import {ref} from 'vue';
import {api, getErrorMessage} from './useApi';

export const activeChatProperty = ref(null);
export const chatMessages = ref([]);
export const chatLoading = ref(false);
export const chatSending = ref(false);
export const chatError = ref('');
export const chatOpener = ref(null);
let opening = false;

export async function openChat(property, opener) {
    if (activeChatProperty.value || opening) return;
    opening = true;
    chatOpener.value = opener || null;
    chatMessages.value = [];
    chatError.value = '';
    chatLoading.value = true;
    try {
        const {data} = await api.get('/messages', {params: {propertyId: property.id}});
        chatMessages.value = data;
    } catch (error) {
        chatError.value = getErrorMessage(error);
    } finally {
        chatLoading.value = false;
        opening = false;
        activeChatProperty.value = property;
    }
}

export async function sendChatMessage(text) {
    const property = activeChatProperty.value;
    const value = text.trim();
    if (!property || !value || chatSending.value) return null;
    chatSending.value = true;
    chatError.value = '';
    try {
        const {data} = await api.post('/messages', {propertyId: property.id, text: value});
        if (activeChatProperty.value?.id === property.id) chatMessages.value.push(data);
        return data;
    } catch (error) {
        chatError.value = getErrorMessage(error);
        return null;
    } finally {
        chatSending.value = false;
    }
}

export function clearChat() {
    chatOpener.value?.focus();
    chatOpener.value = null;
    activeChatProperty.value = null;
    chatMessages.value = [];
    chatError.value = '';
}
