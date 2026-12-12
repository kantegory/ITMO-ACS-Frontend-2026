const moneyFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});
const ratingFormat = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1 });

export const formatMoney = amount => moneyFormat.format(amount);
export const formatRating = rating => ratingFormat.format(rating);
export const photoSource = file => '/assets/images/' + encodeURIComponent(file);
