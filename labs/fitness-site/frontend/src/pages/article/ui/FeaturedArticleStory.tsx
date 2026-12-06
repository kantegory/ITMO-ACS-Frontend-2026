import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Quote,
  Share2,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { ArticleCard } from "../../../entities/article/ui/ArticleCard/ArticleCard";
import { Avatar, Badge, Button } from "../../../shared/ui";
import { articleSections, recommendations } from "../model/articleContent";
import { useFeaturedArticleModel } from "../model/useFeaturedArticleModel";
import strengthImage from "../../../assets/images/Cover.webp";
import athleteImage from "../../../assets/images/Athlete.webp";
import styles from "./articlePage.module.css";

export const FeaturedArticleStory = () => {
  const navigate = useNavigate();
  const { copyArticleLink, copyStatus, saved, shareUrl, toggleSaved } =
    useFeaturedArticleModel();

  return (
    <>
      <main className={styles.page}>
        <div className={styles.contentWidth}>
          <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
            <Link to="/">Главная</Link>
            <span aria-hidden="true">›</span>
            <Link to="/blog">Журнал</Link>
          </nav>

          <div className={styles.category}>
            <Badge tone="green">Мотивация</Badge>
          </div>
          <header className={styles.articleHeader}>
            <h1>Как начать тренироваться и не бросить</h1>
            <p>
              Не новая жизнь с понедельника, а небольшие действия уже сегодня.
              Разбираемся, как превратить движение в привычку без надрыва и
              чувства вины.
            </p>
            <div className={styles.byline}>
              <div className={styles.author}>
                <Avatar name="Елена Смирнова" imageSrc={athleteImage} />
                <span>
                  <strong>Елена Смирнова</strong>
                  <small>
                    Фитнес-тренер · 12 октября 2026 · 7 минут чтения
                  </small>
                </span>
              </div>
              <span className={styles.expertChecked}>
                <Check size={14} /> Проверено экспертом
              </span>
            </div>
          </header>

          <figure className={styles.cover}>
            <img
              src={strengthImage}
              alt="Спортсменка готовится к пробежке в парке"
            />
            <figcaption>
              Большие перемены часто начинаются с самой обычной прогулки.
            </figcaption>
          </figure>

          <div className={styles.articleLayout}>
            <aside className={styles.sidebar}>
              <nav
                className={styles.tableOfContents}
                aria-label="В этой статье"
              >
                <h2>В этой статье</h2>
                {articleSections.map((section) => (
                  <a key={section.id} href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
              <div className={styles.saveCard}>
                <p>Сохраните, чтобы вернуться к статье в нужный момент.</p>
                <Button
                  variant={saved ? "basic" : "contoured"}
                  onClick={toggleSaved}
                  aria-pressed={saved}
                >
                  {saved ? <Check size={15} /> : <Bookmark size={15} />}
                  {saved ? "Сохранено" : "Сохранить статью"}
                </Button>
              </div>
            </aside>

            <article className={styles.articleBody}>
              <p className={styles.lead}>
                Вы покупаете форму, составляете идеальный план и обещаете себе
                заниматься пять раз в неделю. Через десять дней энтузиазм
                заканчивается. Знакомо? Дело не в слабой воле: чаще всего мы
                просто начинаем слишком резко.
              </p>

              <section id="why">
                <h2>Начните не с цели, а с причины</h2>
                <p>
                  «Хочу быть в форме» — хорошее желание, но оно редко помогает в
                  дождливый вечер. Попробуйте ответить конкретнее: что изменится
                  в вашей повседневной жизни, если движения станет больше?
                </p>
                <p>
                  Может быть, вы хотите подниматься по лестнице без одышки,
                  меньше уставать после работы или легко играть с ребёнком.
                  Личная причина делает тренировку не наказанием за съеденный
                  десерт, а способом позаботиться о себе.
                </p>
                <blockquote>
                  <Quote size={20} aria-hidden="true" />
                  <p>
                    Лучшая тренировка — не самая тяжёлая. Это та, которую вы
                    сможете повторить.
                  </p>
                  <cite>Елена Смирнова, тренер FitLife</cite>
                </blockquote>
              </section>

              <section id="small-start">
                <h2>Пусть первый шаг будет маленьким</h2>
                <p>
                  Начните с 10–15 минут два или три раза в неделю. Это может
                  быть лёгкая разминка, короткая силовая тренировка или прогулка
                  быстрым шагом. Сейчас важнее повторяемость, а не количество
                  сожжённых калорий.
                </p>
                <p>
                  После занятия спросите себя: «Остались ли у меня силы на ещё
                  немного?» Если да, вы выбрали хороший стартовый уровень.
                  Увеличивайте нагрузку постепенно, когда текущий ритм станет
                  привычным.
                </p>
              </section>

              <section id="less-decisions">
                <h2>Уберите лишние решения</h2>
                <p>
                  Привычке проще появиться, когда не нужно каждый раз
                  договариваться с собой заново. Подготовьте условия заранее —
                  пусть начать будет легче, чем отложить.
                </p>
                <ol className={styles.steps}>
                  <li>
                    <span>1</span>
                    <div>
                      <strong>Выберите понятное время</strong>
                      <p>
                        Привяжите занятие к тому, что уже делаете: после
                        утреннего кофе или сразу после завершения рабочего дня.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>2</span>
                    <div>
                      <strong>Подготовьте всё с вечера</strong>
                      <p>
                        Положите форму и коврик на видное место. Сохраните
                        тренировку, чтобы не тратить время на поиски.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>3</span>
                    <div>
                      <strong>Договоритесь о минимуме</strong>
                      <p>
                        В сложный день достаточно пяти минут разминки. Это не
                        провал, а способ сохранить связь с новой привычкой.
                      </p>
                    </div>
                  </li>
                </ol>
              </section>

              <section id="first-week">
                <div className={styles.weekPlan}>
                  <h2>Простой план первой недели</h2>
                  <dl>
                    <div>
                      <dt>Понедельник</dt>
                      <dd>15 минут мягкой йоги</dd>
                    </div>
                    <div>
                      <dt>Среда</dt>
                      <dd>20 минут тренировки на всё тело</dd>
                    </div>
                    <div>
                      <dt>Суббота</dt>
                      <dd>30 минут прогулки в приятном темпе</dd>
                    </div>
                  </dl>
                  <p>
                    Между занятиями — отдых. Прислушивайтесь к своему
                    самочувствию.
                  </p>
                </div>
              </section>

              <section id="return">
                <h2>Пропустили день? Просто возвращайтесь.</h2>
                <p>
                  У всех бывают дедлайны, простуды и дни, когда хочется только
                  отдыха. Один пропуск не перечёркивает ваши усилия. Не
                  пытайтесь «отработать» его двойной нагрузкой — вернитесь к
                  обычному плану на следующем занятии.
                </p>
                <p>
                  Замечайте не только цифры: стало легче просыпаться, улучшилось
                  настроение, меньше болит спина. Записывайте эти изменения.
                  Именно они напоминают, зачем вы начали, когда мотивация
                  становится тише.
                </p>
                <p>
                  Вам не нужно быть идеальным спортсменом. Достаточно снова
                  выбрать движение — в том объёме, который подходит вам сегодня.
                </p>
              </section>

              <aside className={styles.ctaCard}>
                <h2>Готовы к первому шагу?</h2>
                <p>
                  Выберите короткую тренировку для начинающих. Мы будем рядом.
                </p>
                <Button variant="basic" onClick={() => navigate("/workouts")}>
                  Найти тренировку <ArrowUpRight size={16} />
                </Button>
              </aside>

              <section className={styles.shareSection} aria-label="Поделиться">
                <h2>Поделиться</h2>
                <div className={styles.shareActions}>
                  <a href={shareUrl} target="_blank" rel="noreferrer">
                    Telegram <Share2 size={14} />
                  </a>
                  <Button variant="contoured" onClick={copyArticleLink}>
                    {copyStatus.startsWith("Ссылка") ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                    Скопировать ссылку
                  </Button>
                </div>
                {copyStatus && (
                  <p
                    className={
                      copyStatus.startsWith("Ссылка")
                        ? styles.copySuccess
                        : styles.copyError
                    }
                    role="status"
                  >
                    {copyStatus}
                  </p>
                )}
              </section>
              <p className={styles.disclaimer}>
                Материал носит информационный характер и не заменяет
                консультацию врача. Если у вас есть ограничения по здоровью,
                обсудите нагрузку со специалистом.
              </p>
            </article>
          </div>
        </div>

        <section className={styles.readNext}>
          <div className={styles.readNextInner}>
            <h2>Читайте также</h2>
            <div className={styles.recommendationGrid}>
              {recommendations.map((article) => (
                <ArticleCard key={article.title} {...article} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
};
