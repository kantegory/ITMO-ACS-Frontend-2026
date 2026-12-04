import { useEffect, useState } from "react";
import axios from "axios";
import {
  blogCategoryLabels,
  getBlogPostImage,
  getReadingTimeMinutes,
  type BlogPostRecord,
} from "../../../entities/article/model/blogPost";

type RemoteArticleResult =
  | { slug: string; status: "found"; article: BlogPostRecord }
  | { slug: string; status: "notFound" | "error" };

export const useArticlePageModel = (articleSlug: string | undefined) => {
  const [remoteResult, setRemoteResult] = useState<RemoteArticleResult | null>(
    null,
  );

  useEffect(() => {
    if (!articleSlug || articleSlug === "start-training") return;

    const controller = new AbortController();
    axios
      .get<BlogPostRecord>(
        `/api/blog/posts/${encodeURIComponent(articleSlug)}`,
        { signal: controller.signal },
      )
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setRemoteResult({
            slug: articleSlug,
            status: "found",
            article: data,
          });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setRemoteResult({ slug: articleSlug, status: "notFound" });
          return;
        }
        console.error("Error fetching blog post:", error);
        setRemoteResult({ slug: articleSlug, status: "error" });
      });

    return () => controller.abort();
  }, [articleSlug]);

  const currentResult =
    remoteResult?.slug === articleSlug ? remoteResult : null;
  const article =
    currentResult?.status === "found" ? currentResult.article : null;

  return {
    article,
    categoryLabel: article ? blogCategoryLabels[article.category] : null,
    createdAtLabel: article
      ? new Date(article.createdAt).toLocaleDateString("ru-RU")
      : "",
    imageSrc: article ? getBlogPostImage(article) : null,
    isLoading: currentResult === null,
    loadFailed: currentResult?.status === "error",
    paragraphs: article ? article.content.split(/\n{2,}/).filter(Boolean) : [],
    readTime: article ? getReadingTimeMinutes(article.content) : 0,
  };
};
