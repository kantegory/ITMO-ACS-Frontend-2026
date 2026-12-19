export const CUISINES = {
  georgian: 'Грузинская',
  japanese: 'Японская',
  italian: 'Итальянская',
  russian: 'Русская',
  lebanese: 'Ливанская',
};

export const CITIES = ['Москва', 'Санкт-Петербург'];

/** Форматирование дат, склонений и названий для шаблонов. */
export function useFormat() {
  const formatDate = (iso) => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

  const formatDateTime = (iso) => new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  function plural(n, one, few, many) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  const cuisineName = (code) => CUISINES[code] ?? code;

  return { formatDate, formatDateTime, plural, cuisineName };
}
