import { Check, Plus } from "lucide-react";
import { Navbar } from "../../../widgets/header";
import { Footer } from "../../../widgets/footer";
import { Button } from "../../../shared/ui";
import { useBlogPageModel } from "../model/useBlogPageModel";
import { BlogArticlesSection } from "./BlogArticlesSection";
import { BlogArticleForm } from "./BlogArticleForm";
import styles from "./blogPage.module.css";

export const BlogPage = () => {
  const {
    category,
    categoryLabel,
    filteredArticlesCount,
    handleArticleCreated,
    handleCategoryChange,
    isLoading,
    loadError,
    page,
    pageCount,
    setPage,
    visibleArticles,
  } = useBlogPageModel();

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="blog-title">
          <div className={styles.contentWidth}>
            <span className={styles.eyebrow}>Журнал FitLife</span>
            <h1 id="blog-title">
              Больше знаний.
              <br />
              Больше заботы о себе.
            </h1>
            <p>
              Честно и понятно о движении, питании и привычках, которые помогают
              чувствовать себя лучше.
            </p>
            <Button
              variant="basic"
              onClick={() =>
                document
                  .getElementById("submit-article")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Написать статью <Plus size={16} />
            </Button>
          </div>
        </section>

        <BlogArticlesSection
          articles={visibleArticles}
          category={category}
          categoryLabel={categoryLabel}
          page={page}
          pageCount={pageCount}
          filteredArticlesCount={filteredArticlesCount}
          isLoading={isLoading}
          loadError={loadError}
          onCategoryChange={handleCategoryChange}
          onPageChange={setPage}
        />

        <section
          id="submit-article"
          className={styles.submitSection}
          aria-labelledby="submit-title"
        >
          <div className={styles.submitLayout}>
            <div className={styles.submitIntro}>
              <span className={styles.sectionKicker}>Создание статьи</span>
              <h2 id="submit-title">Ваша история может вдохновить</h2>
              <p>
                Расскажите о своей первой тренировке, любимом рецепте или
                маленькой победе. У каждого есть опыт, которым стоит поделиться.
              </p>
              <div className={styles.guidelines}>
                <h3>Пишем с заботой</h3>
                <ul>
                  <li>
                    <Check size={15} /> Делитесь личным опытом, а не обещаниями
                  </li>
                  <li>
                    <Check size={15} /> Проверяйте факты и указывайте источники
                  </li>
                  <li>
                    <Check size={15} /> Поддерживайте, а не сравнивайте
                  </li>
                </ul>
              </div>
            </div>
            <BlogArticleForm onArticleCreated={handleArticleCreated} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};
