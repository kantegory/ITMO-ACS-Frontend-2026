import type { FC } from "react";
import styles from "./workoutCard.module.css";
import { ArrowUpRight } from "lucide-react";
import {
  SkillLevelBadge,
  WorkoutTypeBadge,
  type SkillLevel,
  type WorkoutType,
} from "../../../../shared/ui/TrainingBadges";
import { Button } from "../../../../shared/ui/Button";

export interface WorkoutCardProps {
  title: string;
  type: WorkoutType;
  level: SkillLevel;
  duration: number;
  calories?: number;
  imageSrc?: string;
  imageAlt?: string;
  ctaLabel?: string;
  onCtaClick: () => void;
  ctaDisabled?: boolean;
  className?: string;
}

export const WorkoutCard: FC<WorkoutCardProps> = ({
  title,
  type,
  level,
  duration,
  calories,
  imageSrc,
  imageAlt = "",
  ctaLabel = "К тренировке",
  onCtaClick,
  ctaDisabled = false,
  className = "",
}) => {
  return (
    <article className={[styles.card, className].filter(Boolean).join(" ")}>
      <div className={styles.cover}>
        <img
          src={imageSrc ?? "/workout-placeholder.svg"}
          alt={imageAlt}
          loading="lazy"
        />
        <WorkoutTypeBadge type={type} className={styles.coverBadge} />
      </div>

      <div className={styles.content}>
        <div className={styles.body}>
          <SkillLevelBadge level={level} />
          <h3 className={styles.title}>{title}</h3>

          <div className={styles.meta}>
            <span className={styles.metaItem}>{duration} мин</span>
            {calories !== undefined && (
              <>
                <span className={styles.metaDot} aria-hidden="true" />
                <span className={styles.metaItem}>{calories} ккал</span>
              </>
            )}
          </div>
        </div>
        <div className={styles.footer}>
          <Button
            variant="contoured"
            onClick={onCtaClick}
            disabled={ctaDisabled}
            className={styles.ctaButton}
          >
            {ctaLabel}
            <ArrowUpRight size={16} className={styles.ctaIcon} />
          </Button>
        </div>
      </div>
    </article>
  );
};
