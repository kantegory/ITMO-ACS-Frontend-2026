import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import type { BlogPostRecord } from "../../../entities/article/model/blogPost";
import {
  blogArticlesPageSize,
  categoryTabs,
  mapBlogPost,
  type ArticleCategoryFilter,
  type BlogArticle,
} from "./blogArticles";

export const useBlogPageModel = () => {
  const [category, setCategory] = useState<ArticleCategoryFilter>("all");
  const [page, setPage] = useState(1);
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get<BlogPostRecord[]>("/api/blog/posts", {
        signal: controller.signal,
        timeout: 5000,
      })
      .then(({ data }) => setArticles(data.map(mapBlogPost)))
      .catch((error: unknown) => {
        if (controller.signal.aborted || axios.isCancel(error)) return;
        console.error("Error fetching blog posts:", error);
        setLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const handleArticleCreated = (article: BlogArticle) => {
    setArticles((current) => [article, ...current]);
    setCategory("all");
    setPage(1);
  };

  const handleCategoryChange = (nextCategory: ArticleCategoryFilter) => {
    setCategory(nextCategory);
    setPage(1);
  };

  const filteredArticles = useMemo(
    () =>
      category === "all"
        ? articles
        : articles.filter((article) => article.category === category),
    [articles, category],
  );
  const pageCount = Math.max(
    1,
    Math.ceil(filteredArticles.length / blogArticlesPageSize),
  );
  const visibleArticles = filteredArticles.slice(
    (page - 1) * blogArticlesPageSize,
    page * blogArticlesPageSize,
  );
  const categoryLabel =
    category === "all"
      ? "Полезное на этой неделе"
      : (categoryTabs.find((item) => item.value === category)?.label ?? "");

  return {
    articles,
    category,
    categoryLabel,
    filteredArticlesCount: filteredArticles.length,
    handleArticleCreated,
    handleCategoryChange,
    isLoading,
    loadError,
    page,
    pageCount,
    setPage,
    visibleArticles,
  };
};
