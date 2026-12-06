import strengthImage from "../../../assets/images/Cover.webp";
import nutritionImage from "../../../assets/images/Cover-1.webp";
import recoveryImage from "../../../assets/images/Cover-2.webp";

export type BlogPostCategory =
  "nutrition" | "health" | "motivation" | "recovery" | "science";

export type BlogPostRecord = {
  id: string;
  title: string;
  content: string;
  category: BlogPostCategory;
  featuredImage: string | null;
  authorId: string;
  createdAt: string;
};

export const blogCategoryLabels: Record<BlogPostCategory, string> = {
  nutrition: "Питание",
  health: "Здоровье",
  motivation: "Мотивация",
  recovery: "Восстановление",
  science: "Наука",
};

export const blogCardCategoryLabels: Record<BlogPostCategory, string> = {
  nutrition: "Питание",
  health: "Тренировки",
  motivation: "Мотивация",
  recovery: "Восстановление",
  science: "Полезное",
};

const blogCategoryImages: Record<BlogPostCategory, string> = {
  nutrition: nutritionImage,
  health: strengthImage,
  motivation: strengthImage,
  recovery: recoveryImage,
  science: nutritionImage,
};

export const getBlogPostImage = (post: BlogPostRecord) =>
  post.featuredImage || blogCategoryImages[post.category];

export const getReadingTimeMinutes = (content: string) =>
  Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 180));
