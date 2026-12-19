import { reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { restaurantsApi } from '@/api';
import { useAsync } from './useAsync';

const DEFAULT_SORT = 'rating:desc';

const asArray = (v) => (v == null ? [] : [v].flat());

/** Фильтры поиска ресторанов, синхронизированные с query-параметрами адреса. */
export function useRestaurantSearch() {
  const route = useRoute();
  const router = useRouter();

  const filters = reactive({
    q: route.query.q ?? '',
    cuisines: asArray(route.query.cuisine),
    city: route.query.city ?? '',
    price: route.query.price ?? '',
    sort: route.query.sort ?? DEFAULT_SORT,
  });

  const { data: restaurants, loading, error, run } = useAsync(restaurantsApi.search, []);

  function toQuery() {
    const query = {};
    if (filters.q) query.q = filters.q;
    if (filters.cuisines.length) query.cuisine = filters.cuisines;
    if (filters.city) query.city = filters.city;
    if (filters.price) query.price = filters.price;
    if (filters.sort !== DEFAULT_SORT) query.sort = filters.sort;
    return query;
  }

  function search() {
    router.replace({ query: toQuery() });
    return run({ ...filters, cuisines: [...filters.cuisines] });
  }

  function reset() {
    Object.assign(filters, { q: '', cuisines: [], city: '', price: '', sort: DEFAULT_SORT });
  }

  // Строку поиска применяем по кнопке, остальные фильтры — сразу.
  watch(() => [filters.cuisines, filters.city, filters.price, filters.sort], search, { deep: true });

  search();

  return { filters, restaurants, loading, error, search, reset };
}
