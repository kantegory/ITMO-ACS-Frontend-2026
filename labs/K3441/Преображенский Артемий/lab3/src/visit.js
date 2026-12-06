export const cuisines = {
  russian: 'Русская',
  italian: 'Итальянская',
  georgian: 'Грузинская',
  european: 'Европейская',
};
export const prices = { low: 'До 1000 ₽', medium: '1000–1999 ₽', high: 'От 2000 ₽' };
export function photo(path) {
  if (/^images\/[a-z-]+\.(jpg|png)$/.test(path)) return '/' + path;
  return /^https?:\/\//.test(path) ? path : '/images/marcellis.jpg';
}
export function imageFallback(event) {
  if (!event.target.src.endsWith('/images/marcellis.jpg')) event.target.src = '/images/marcellis.jpg';
}

export function moscowDay(offset = 0) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(
    new Date(Date.now() + offset * 86400000),
  );
}

export function validateVisit(params) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(params.date) ||
    !/^\d{2}:\d{2}$/.test(params.start) ||
    !/^\d{2}:\d{2}$/.test(params.end)
  ) {
    return 'Укажите дату, начало и окончание визита.';
  }
  const day = new Date(`${params.date}T00:00:00Z`);
  const start = new Date(`${params.date}T${params.start}:00+03:00`);
  const end = new Date(`${params.date}T${params.end}:00+03:00`);
  if (
    !Number.isFinite(+day) ||
    !Number.isFinite(+start) ||
    !Number.isFinite(+end) ||
    day.toISOString().slice(0, 10) !== params.date
  )
    return 'Укажите существующую дату и время.';
  if (start <= new Date()) return 'Выберите дату и время в будущем.';
  if (params.start < '12:00' || params.end > '23:00') return 'Выберите время с 12:00 до 23:00.';
  if (end <= start) return 'Окончание должно быть позже начала.';
  if (!Number.isInteger(params.guests) || params.guests < 1 || params.guests > 6)
    return 'Укажите от 1 до 6 гостей.';
  return '';
}

export function visitPayload(params, restaurantId) {
  return {
    restaurant_id: restaurantId,
    start_time: new Date(`${params.date}T${params.start}:00+03:00`).toISOString(),
    end_time: new Date(`${params.date}T${params.end}:00+03:00`).toISOString(),
    guests_count: params.guests,
  };
}

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Дата не указана';
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Moscow',
  });
}

export function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Moscow',
  });
}
