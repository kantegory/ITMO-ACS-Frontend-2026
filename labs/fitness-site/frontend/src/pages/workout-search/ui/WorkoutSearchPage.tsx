import { Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "../../../shared/ui/EmptyState";
import { Button } from "../../../shared/ui/Button";
import { Pagination } from "../../../shared/ui/Pagination";
import { TextInput } from "../../../shared/ui/FormControls/TextInput";
import { WorkoutCard } from "../../../entities/workout/ui/WorkoutCard/WorkoutCard";
import {
  categoryOptions,
  getWorkoutCountLabel,
  isSortOrder,
  levelOptions,
} from "../model/filters";
import { useWorkoutSearchModel } from "../model/useWorkoutSearchModel";
import { Navbar } from "../../../widgets/header";
import { Footer } from "../../../widgets/footer";
import { WorkoutFilterPanel } from "./WorkoutFilterPanel";
import styles from "./workoutSearchPage.module.css";

export const WorkoutSearchPage = () => {
  const navigate = useNavigate();
  const {
    appliedFilters,
    appliedSearch,
    applyFilters,
    changeDraftLevel,
    changeDraftMaxDuration,
    changeDraftMinDuration,
    changeSortOrder,
    draftFilters,
    durationIsFiltered,
    filteredWorkouts,
    isLoading,
    loadError,
    page,
    pageCount,
    removeDuration,
    removeLevel,
    removeSearch,
    removeType,
    resetFilters,
    searchValue,
    searchWorkouts,
    setPage,
    setSearchValue,
    sortOrder,
    toggleDraftType,
    visibleWorkouts,
  } = useWorkoutSearchModel();

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <section className={styles.searchHero} aria-labelledby="search-title">
          <div className={styles.contentWidth}>
            <span className={styles.eyebrow}>Библиотека тренировок</span>
            <h1 id="search-title">Каталог тренировок</h1>
            <p>Подберите тренировку по настроению, цели и времени</p>
            <form className={styles.searchForm} onSubmit={searchWorkouts}>
              <TextInput
                label="Поиск по названию"
                placeholder="Например, йога или тренировка на всё тело"
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
              />
              <Button variant="basic" type="submit">
                Найти <Search size={16} />
              </Button>
            </form>
          </div>
        </section>

        <section
          className={styles.resultsSection}
          aria-label="Результаты поиска"
        >
          <div className={styles.resultsLayout}>
            <WorkoutFilterPanel
              filters={draftFilters}
              onTypeChange={toggleDraftType}
              onLevelChange={changeDraftLevel}
              onMinDurationChange={changeDraftMinDuration}
              onMaxDurationChange={changeDraftMaxDuration}
              onSubmit={applyFilters}
              onReset={resetFilters}
            />

            <div className={styles.resultContent}>
              <div className={styles.resultToolbar}>
                <strong>
                  Найдено {filteredWorkouts.length}{" "}
                  {getWorkoutCountLabel(filteredWorkouts.length)}
                </strong>
                <label className={styles.sortControl}>
                  <span className="visually-hidden">Сортировка тренировок</span>
                  <select
                    value={sortOrder}
                    onChange={(event) => {
                      if (isSortOrder(event.target.value)) {
                        changeSortOrder(event.target.value);
                      }
                    }}
                  >
                    <option value="popular">Сначала популярные</option>
                    <option value="duration">Сначала короткие</option>
                    <option value="calories">Больше калорий</option>
                  </select>
                </label>
              </div>

              <div
                className={styles.activeFilters}
                aria-label="Активные фильтры"
              >
                {appliedFilters.types.map((type) => {
                  const option = categoryOptions.find(
                    (category) => category.value === type,
                  );
                  if (!option) return null;
                  return (
                    <button
                      className={styles.filterChip}
                      key={type}
                      type="button"
                      onClick={() => removeType(type)}
                    >
                      {option.label} <X size={12} />
                    </button>
                  );
                })}
                {appliedFilters.level !== "any" && (
                  <button
                    className={styles.filterChip}
                    type="button"
                    onClick={removeLevel}
                  >
                    {
                      levelOptions.find(
                        (option) => option.value === appliedFilters.level,
                      )?.label
                    }{" "}
                    <X size={12} />
                  </button>
                )}
                {durationIsFiltered && (
                  <button
                    className={styles.filterChip}
                    type="button"
                    onClick={removeDuration}
                  >
                    {appliedFilters.minDuration}–{appliedFilters.maxDuration}{" "}
                    мин <X size={12} />
                  </button>
                )}
                {appliedSearch && (
                  <button
                    className={styles.filterChip}
                    type="button"
                    onClick={removeSearch}
                  >
                    «{appliedSearch}» <X size={12} />
                  </button>
                )}
              </div>

              {loadError ? (
                <p role="alert">
                  Не удалось загрузить тренировки. Проверьте, что backend
                  запущен, и обновите страницу.
                </p>
              ) : isLoading ? (
                <p role="status">Загружаем тренировки…</p>
              ) : visibleWorkouts.length > 0 ? (
                <>
                  <div className={styles.workouts}>
                    {visibleWorkouts.map((workout) => (
                      <WorkoutCard
                        key={workout.title}
                        {...workout}
                        onCtaClick={() => navigate(`/workouts/${workout.slug}`)}
                      />
                    ))}
                  </div>
                  <Pagination
                    page={page}
                    pageCount={pageCount}
                    onChange={setPage}
                    label="Страницы тренировок"
                  />
                </>
              ) : (
                <EmptyState
                  title="Ничего не найдено"
                  description="Попробуйте другой тип тренировки или увеличьте длительность."
                  action={
                    <Button variant="contoured" onClick={resetFilters}>
                      Сбросить фильтры
                    </Button>
                  }
                />
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};
