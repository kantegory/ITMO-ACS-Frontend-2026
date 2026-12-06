import { Activity, Check, Dumbbell, X } from "lucide-react";
import { Button, Radio, Tabs } from "../../../shared/ui";
import { workoutTabs, type Workout } from "../model/profile";
import { useProfileWorkoutsModel } from "../model/useProfileWorkoutsModel";
import styles from "./profilePage.module.css";

type ProfileWorkoutSectionProps = {
  workouts: Workout[];
  onWorkoutCompleted: (workoutId: string) => void;
  onError: (message: string) => void;
};

export const ProfileWorkoutSection = ({
  workouts,
  onWorkoutCompleted,
  onError,
}: ProfileWorkoutSectionProps) => {
  const {
    closeCompletion,
    completeWorkout,
    completionOpen,
    feeling,
    isSaving,
    openCompletion,
    selectedWorkout,
    setFeeling,
    setWorkoutTab,
    visibleWorkouts,
    workoutTab,
  } = useProfileWorkoutsModel({ workouts, onWorkoutCompleted, onError });

  return (
    <section
      id="workouts"
      className={styles.workoutsSection}
      aria-labelledby="workouts-title"
    >
      <div className={styles.contentWidth}>
        <span className={styles.sectionKicker}>Мои тренировки</span>
        <header className={styles.sectionHeader}>
          <h2 id="workouts-title">Ваш план движения</h2>
          <p>Тренировки на ближайшие дни и уже достигнутые победы.</p>
        </header>

        <Tabs
          label="Тренировки"
          items={[...workoutTabs]}
          value={workoutTab}
          onChange={setWorkoutTab}
        />

        <div className={styles.workoutList}>
          {visibleWorkouts.map((workout) => (
            <article className={styles.workoutRow} key={workout.id}>
              <span
                className={
                  workout.status === "completed"
                    ? styles.workoutIconDone
                    : styles.workoutIcon
                }
                aria-hidden="true"
              >
                {workout.status === "completed" ? (
                  <Check size={18} />
                ) : workout.duration < 30 ? (
                  <Activity size={18} />
                ) : (
                  <Dumbbell size={18} />
                )}
              </span>
              <div className={styles.workoutDetails}>
                <h3>{workout.title}</h3>
                <p>{workout.date}</p>
              </div>
              <div className={styles.workoutActions}>
                <span
                  className={
                    workout.status === "completed"
                      ? styles.statusDone
                      : styles.statusPlanned
                  }
                >
                  {workout.status === "completed"
                    ? "Завершена"
                    : "Запланирована"}
                </span>
                {workout.status === "planned" && (
                  <Button
                    variant="contoured"
                    className={styles.finishButton}
                    onClick={() => openCompletion(workout.id)}
                  >
                    Завершить
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>

        {completionOpen && selectedWorkout && (
          <div className={styles.completionLayout}>
            <div className={styles.completionCopy}>
              <h3>Ещё одна победа — ваша.</h3>
              <p>
                После подтверждения тренировка появится в истории, а время
                занятия — в статистике прогресса.
              </p>
            </div>
            <form className={styles.completionCard} onSubmit={completeWorkout}>
              <button
                className={styles.closeButton}
                type="button"
                aria-label="Закрыть"
                onClick={closeCompletion}
              >
                <X size={16} />
              </button>
              <h3>Отличная работа!</h3>
              <p>{selectedWorkout.title}</p>
              <div className={styles.workoutMeta}>
                <span className={styles.durationBadge}>
                  {selectedWorkout.duration} минут
                </span>
                <span className={styles.caloriesBadge}>240 ккал</span>
              </div>
              <fieldset className={styles.feelingOptions}>
                <legend>Как вы себя чувствуете?</legend>
                <Radio
                  name="feeling"
                  value="energetic"
                  label="Полон(на) энергии"
                  checked={feeling === "energetic"}
                  onChange={(event) => setFeeling(event.target.value)}
                />
                <Radio
                  name="feeling"
                  value="tired"
                  label="Хорошо, но было непросто"
                  checked={feeling === "tired"}
                  onChange={(event) => setFeeling(event.target.value)}
                />
                <Radio
                  name="feeling"
                  value="rest"
                  label="Нужен отдых"
                  checked={feeling === "rest"}
                  onChange={(event) => setFeeling(event.target.value)}
                />
              </fieldset>
              <div className={styles.completionActions}>
                <Button variant="contoured" onClick={closeCompletion}>
                  Отмена
                </Button>
                <Button variant="basic" type="submit" disabled={isSaving}>
                  Завершить
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};
