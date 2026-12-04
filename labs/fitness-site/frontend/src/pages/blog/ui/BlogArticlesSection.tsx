import { ArticleCard } from "../../../entities/article/ui/ArticleCard/ArticleCard";
import { Pagination, Tabs } from "../../../shared/ui";
import {
  categoryTabs,
  type ArticleCategoryFilter,
  type BlogArticle,
} from "../model/blogArticles";
import styles from "./blogPage.module.css";

type BlogArticlesSectionProps = {
  articles: BlogArticle[];
  category: ArticleCategoryFilter;
  categoryLabel: string;
  page: number;
  pageCount: number;
  filteredArticlesCount: number;
  isLoading: boolean;
  loadError: boolean;
  onCategoryChange: (category: ArticleCategoryFilter) => void;
  onPageChange: (page: number) => void;
};

export const BlogArticlesSection = ({
  articles,
  category,
  categoryLabel,
  page,
  pageCount,
  filteredArticlesCount,
  isLoading,
  loadError,
  onCategoryChange,
  onPageChange,
}: BlogArticlesSectionProps) => {
  return (
    <section className={styles.articlesSection} aria-label="Статьи журнала">
      <div className={styles.contentWidth}>
        <Tabs
          label="Категории статей"
          items={categoryTabs.map((item) => ({
            value: item.value,
            label: item.label,
          }))}
          value={category}
          onChange={onCategoryChange}
        />
        <div className={styles.articlesMeta}>
          <span>{categoryLabel}</span>
          <span>
            {articles.length} из {filteredArticlesCount} статей
          </span>
        </div>
        {isLoading ? (
          <p role="status">Загружаем статьи…</p>
        ) : loadError ? (
          <p role="alert">
            Не удалось загрузить статьи. Попробуйте обновить страницу или зайти
            позже.
          </p>
        ) : filteredArticlesCount === 0 ? (
          <p>В этой категории пока нет статей.</p>
        ) : (
          <>
            <div className={styles.articleGrid}>
              {articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  category={article.categoryLabel}
                  title={article.title}
                  excerpt={article.excerpt}
                  date={article.date}
                  readTime={article.readTime}
                  imageSrc={article.imageSrc}
                  linkTo={`/blog/${article.id}`}
                />
              ))}
            </div>
            <Pagination
              page={page}
              pageCount={pageCount}
              onChange={onPageChange}
              label="Страницы статей"
            />
          </>
        )}
      </div>
    </section>
  );
};
