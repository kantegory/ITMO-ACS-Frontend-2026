import {
  blogCardCategoryLabels,
  getBlogPostImage,
  getReadingTimeMinutes,
  type BlogPostCategory,
  type BlogPostRecord,
} from "../../../entities/article/model/blogPost";

export type ArticleCategory =
  "workouts" | "nutrition" | "motivation" | "recovery" | "useful";

export type BlogArticle = {
  id: string;
  title: string;
  category: ArticleCategory;
  categoryLabel: string;
  excerpt: string;
  readTime: number;
  imageSrc: string;
  date: string;
};

export const categoryTabs = [
  { value: "all", label: "Все статьи" },
  { value: "workouts", label: "Тренировки" },
  { value: "nutrition", label: "Питание" },
  { value: "motivation", label: "Мотивация" },
  { value: "recovery", label: "Восстановление" },
  { value: "useful", label: "Полезное" },
] as const;

export type ArticleCategoryFilter = (typeof categoryTabs)[number]["value"];

export const blogArticlesPageSize = 3;

export const categoryByBackendCategory: Record<
  BlogPostCategory,
  ArticleCategory
> = {
  nutrition: "nutrition",
  health: "workouts",
  motivation: "motivation",
  recovery: "recovery",
  science: "useful",
};

export const backendCategoryByArticleCategory: Record<
  ArticleCategory,
  BlogPostCategory
> = {
  workouts: "health",
  nutrition: "nutrition",
  motivation: "motivation",
  recovery: "recovery",
  useful: "science",
};

export const mapBlogPost = (post: BlogPostRecord): BlogArticle => {
  const category = categoryByBackendCategory[post.category];

  return {
    id: post.id,
    title: post.title,
    category,
    categoryLabel: blogCardCategoryLabels[post.category],
    excerpt: post.content,
    readTime: getReadingTimeMinutes(post.content),
    imageSrc: getBlogPostImage(post),
    date: new Date(post.createdAt).toLocaleDateString("ru-RU"),
  };
};
