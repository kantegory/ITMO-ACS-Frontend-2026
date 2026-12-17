export const industries = ["IT", "Маркетинг", "Управление"];
export const experiences = ["Без опыта", "От 1 года", "От 3 лет"];
export const money = (value) =>
  `${Number(value || 0).toLocaleString("ru-RU")} ₽`;
export const own = (row, user) => String(row.userId) === String(user.id);
