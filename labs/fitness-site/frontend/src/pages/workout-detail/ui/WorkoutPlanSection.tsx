import { CheckCircle2, Flame } from "lucide-react";
import { Accordion } from "../../../shared/ui";
import type { WorkoutPresentation } from "../model/workoutPresentation";
import styles from "./workoutDetailPage.module.css";

type WorkoutPlanSectionProps = {
  presentation: WorkoutPresentation;
};

export const WorkoutPlanSection = ({
  presentation,
}: WorkoutPlanSectionProps) => (
  <section className={styles.planSection}>
    <div className={styles.planLayout}>
      <aside className={styles.planIntro}>
        <span className={styles.planIcon}>
          <Flame size={19} />
        </span>
        <h2>{presentation.focusTitle}</h2>
        <p>{presentation.focusDescription}</p>
        <div className={styles.equipment}>
          <h3>Что понадобится</h3>
          {presentation.equipment.map((item) => (
            <span key={item}>
              <CheckCircle2 size={14} /> {item}
            </span>
          ))}
        </div>
        <p className={styles.safetyNote}>
          При боли или головокружении остановитесь. При наличии противопоказаний
          проконсультируйтесь с врачом.
        </p>
      </aside>

      <section className={styles.exercisePlan} aria-labelledby="plan-title">
        <h2 id="plan-title">План тренировки</h2>
        <div className={styles.exerciseList}>
          {presentation.exercises.map((exercise, index) => (
            <Accordion
              key={exercise.title}
              title={
                <span className={styles.exerciseTitle}>
                  <strong>{exercise.title}</strong>
                  <small>{exercise.meta}</small>
                </span>
              }
              defaultOpen={index === 0}
            >
              {exercise.description}
            </Accordion>
          ))}
        </div>
      </section>
    </div>
  </section>
);
