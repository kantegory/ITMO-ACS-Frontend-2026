import nutritionImage from "../../../assets/images/Cover-1.webp";
import recoveryImage from "../../../assets/images/Cover-2.webp";

export const articleSections = [
  { id: "why", title: "Начните не с цели, а с причины" },
  { id: "small-start", title: "Пусть первый шаг будет маленьким" },
  { id: "less-decisions", title: "Уберите лишние решения" },
  { id: "first-week", title: "План первой недели" },
  { id: "return", title: "Пропустили день? Просто возвращайтесь." },
];

export const recommendations = [
  {
    category: "Питание",
    title: "Тарелка баланса: питание без крайностей",
    excerpt:
      "Простые привычки помогают поддерживать силы и выбирать заботу о себе каждый день.",
    date: "12 октября 2026 · Редакция FitLife",
    readTime: 5,
    imageSrc: nutritionImage,
    linkTo: "/blog",
  },
  {
    category: "Восстановление",
    title: "Почему отдых делает вас сильнее",
    excerpt:
      "Восстановление — часть пути. Разбираемся, как дать телу время на перезагрузку.",
    date: "12 октября 2026 · Редакция FitLife",
    readTime: 6,
    imageSrc: recoveryImage,
    linkTo: "/blog",
  },
];
