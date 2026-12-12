const moneyFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});
const ratingFormat = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1 });

export const formatMoney = amount => moneyFormat.format(amount);
export const formatRating = rating => ratingFormat.format(rating);
export const photoSource = file => '/assets/images/' + encodeURIComponent(file);

const timeZone = 'Europe/Moscow';
const visitFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone });
const localDateFormat = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone });

export const localDate = now => localDateFormat.format(now);
export const visitDate = (date, time) => new Date(date + 'T' + time + ':00+03:00');
export const formatVisit = visit => visitFormat.format(visit);
export const formatTime = (hour, minute = 0) =>
  [hour, minute].map(value => String(value).padStart(2, '0')).join(':');
