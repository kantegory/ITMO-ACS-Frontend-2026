import { ArrowUpRight } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Avatar, Badge, Button } from "../../../shared/ui";
import { Navbar } from "../../../widgets/header";
import { Footer } from "../../../widgets/footer";
import athleteImage from "../../../assets/images/Athlete.webp";
import { FeaturedArticleStory } from "./FeaturedArticleStory";
import { useArticlePageModel } from "../model/useArticlePageModel";
import styles from "./articlePage.module.css";

export const ArticlePage = () => {
  const { articleSlug } = useParams();
  const navigate = useNavigate();
  const {
    article,
    categoryLabel,
    createdAtLabel,
    imageSrc,
    isLoading,
    loadFailed,
    paragraphs,
    readTime,
  } = useArticlePageModel(articleSlug);

  if (articleSlug === "start-training") {
    return (
      <>
        <Navbar />
        <FeaturedArticleStory />
        <Footer />
      </>
    );
  }

  if (article && categoryLabel) {
    return (
      <>
        <Navbar />
        <main className={styles.page}>
          <div className={styles.contentWidth}>
            <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
              <Link to="/">Главная</Link>
              <span aria-hidden="true">›</span>
              <Link to="/blog">Журнал</Link>
            </nav>
            <div className={styles.category}>
              <Badge tone="green">{categoryLabel}</Badge>
            </div>
            <header className={styles.articleHeader}>
              <h1>{article.title}</h1>
              <div className={styles.byline}>
                <div className={styles.author}>
                  <Avatar name="Редакция FitLife" imageSrc={athleteImage} />
                  <span>
                    <strong>Редакция FitLife</strong>
                    <small>
                      {createdAtLabel}
                      {" · "}
                      {readTime} мин чтения
                    </small>
                  </span>
                </div>
              </div>
            </header>
            <figure className={styles.cover}>
              <img src={imageSrc ?? ""} alt="" />
            </figure>
            <article
              className={`${styles.articleBody} ${styles.remoteArticleBody}`}
            >
              {paragraphs.map((paragraph, index) => (
                <p
                  className={index === 0 ? styles.lead : undefined}
                  key={index}
                >
                  {paragraph}
                </p>
              ))}
            </article>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className={styles.notFound}>
        <h1>
          {isLoading
            ? "Загружаем статью…"
            : loadFailed
              ? "Не удалось загрузить статью"
              : "Статья не найдена"}
        </h1>
        <p>
          {isLoading
            ? "Пожалуйста, подождите."
            : loadFailed
              ? "Проверьте соединение с backend и попробуйте ещё раз."
              : "Посмотрите другие материалы журнала FitLife."}
        </p>
        <Button variant="basic" onClick={() => navigate("/blog")}>
          К журналу <ArrowUpRight size={16} />
        </Button>
      </main>
      <Footer />
    </>
  );
};
