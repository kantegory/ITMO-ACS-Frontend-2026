export const catalogLink = { name: 'catalog', hash: '#catalog' };

export const restaurantLink = id => ({ name: 'restaurant', params: { id } });

export const bookingLogin = restaurant => ({ name: 'login', query: { restaurant } });

export function afterAuth(restaurant) {
  if (typeof restaurant === 'string' && /^[a-z0-9-]+$/.test(restaurant)) {
    return { ...restaurantLink(restaurant), query: { book: '1' } };
  }
  return { name: 'account' };
}
