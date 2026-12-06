import { ArrowRight } from "lucide-react";
import { ArticleCard } from "../../../entities/article/ui/ArticleCard";
import { WorkoutCard } from "../../../entities/workout/ui/WorkoutCard";
import { Footer } from "../../../widgets/footer";
import { Navbar } from "../../../widgets/header";
import { workoutTabs } from "../model/constants";
import { useHomePageModel } from "../model/useHomePageModel";
import {
  Button,
  EmptyState,
  Pagination,
  RangeSlider,
  Tabs,
  TextInput,
} from "../../../shared/ui";
import character from "../../../assets/images/fitlife_ch.webp";
import { useNavigate } from "react-router-dom";
import styles from "./homePage.module.css";

export const HomePage = () => {
  const navigate = useNavigate();
  const {
    changeMaxDuration,
    changeSearch,
    changeType,
    featuredArticles,
    maxDuration,
    page,
    pageCount,
    resetWorkoutFilters,
    search,
    selectedType,
    setPage,
    visibleWorkouts,
  } = useHomePageModel();

  return (
    <>
      <Navbar />
      <main id="home" className={styles.content}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1>Становитесь сильнее. Чувствуйте себя лучше.</h1>
            <p>
              Тренировки, которые впишутся в вашу жизнь. От первого шага до
              новых рекордов — вместе с FitLife.
            </p>

            <Button variant="basic" onClick={() => navigate("/workouts")}>
              Найти свою тренировку <ArrowRight size={18} />
            </Button>
          </div>
          <div className={styles.heroVisual}>
            <img
              src={character}
              alt="Фирменный персонаж"
              width={561}
              height={600}
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </section>

        <section
          id="workouts"
          className={styles.section}
          aria-labelledby="workouts-title"
        >
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.eyebrow}>Выбирайте свой ритм</span>
              <h2 id="workouts-title">Тренировки</h2>
            </div>
          </div>
          <div className={styles.workoutFilters}>
            <TextInput
              className={styles.searchInput}
              label="Поиск по названию"
              type="search"
              placeholder="Например, йога"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
            />
            <Tabs
              label="Фильтр по направлению"
              items={[...workoutTabs]}
              value={selectedType}
              onChange={changeType}
            />
          </div>

          <div className={styles.durationFilter}>
            <RangeSlider
              label="Длительность"
              min={10}
              max={45}
              value={maxDuration}
              unit=" мин"
              hint="Показать тренировки не дольше выбранного времени"
              onChange={changeMaxDuration}
            />
          </div>

          {visibleWorkouts.length > 0 ? (
            <div className={styles.workouts}>
              {visibleWorkouts.map((workout) => (
                <WorkoutCard
                  key={workout.title}
                  {...workout}
                  onCtaClick={() => navigate(`/workouts/${workout.slug}`)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Ничего не найдено"
              description="Попробуйте другой запрос или увеличьте длительность тренировки."
              action={
                <Button variant="contoured" onClick={resetWorkoutFilters}>
                  Сбросить фильтры
                </Button>
              }
            />
          )}
          <Pagination
            page={page}
            pageCount={pageCount}
            onChange={setPage}
            label="Страницы тренировок"
          />
          <Button
            variant="contoured"
            onClick={() => navigate("/workouts")}
            className={styles.allButton}
          >
            Все тренировки <ArrowRight size={16} />
          </Button>
        </section>

        <section
          id="articles"
          className={styles.section}
          aria-labelledby="articles-title"
        >
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.eyebrow}>Журнал FitLife</span>
              <h2 id="articles-title">
                Здоровые привычки начинаются со знаний
              </h2>
              <p>Понятно о тренировках, питании и заботе о себе.</p>
            </div>
          </div>
          <div className={styles.articleGrid}>
            {featuredArticles.map(
              ({ article, categoryLabel, date, imageSrc, readTime }) => {
                return (
                  <ArticleCard
                    key={article.id}
                    category={categoryLabel}
                    title={article.title}
                    excerpt={article.content}
                    date={date}
                    readTime={readTime}
                    imageSrc={imageSrc}
                    linkTo={`/blog/${article.id}`}
                  />
                );
              },
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};
