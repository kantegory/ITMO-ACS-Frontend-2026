import {onScopeDispose, ref, watch} from 'vue';
import {api, getErrorMessage} from './useApi';

export function useProperties(filters) {
    const properties = ref([]);
    const loading = ref(false);
    const error = ref('');
    const appliedQuery = ref(filters.query.value.trim());
    let requestId = 0;
    let searchTimer;

    async function load() {
        const request = ++requestId;
        loading.value = true;
        error.value = '';
        const params = {};
        if (appliedQuery.value) params.title_like = appliedQuery.value;
        if (filters.type.value) params.type = filters.type.value;
        if (filters.city.value) params.city = filters.city.value;
        if (filters.maxPrice.value < 200000) params.price_lte = filters.maxPrice.value;
        try {
            const {data} = await api.get('/properties', {params});
            if (request === requestId) properties.value = data;
        } catch (reason) {
            if (request === requestId) error.value = getErrorMessage(reason);
        } finally {
            if (request === requestId) loading.value = false;
        }
    }

    watch(filters.query, value => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            appliedQuery.value = value.trim();
            load();
        }, 300);
    });
    watch([filters.type, filters.city, filters.maxPrice], load);
    onScopeDispose(() => clearTimeout(searchTimer));
    load();
    return {properties, loading, error, reload: load};
}
