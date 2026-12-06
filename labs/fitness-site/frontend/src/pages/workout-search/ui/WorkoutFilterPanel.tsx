import type { FormEvent } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button, Checkbox, Radio, RangeSlider } from "../../../shared/ui";
import type {
  SkillLevel,
  WorkoutType,
} from "../../../shared/ui/TrainingBadges";
import { categoryOptions, levelOptions, type Filters } from "../model/filters";
import styles from "./workoutSearchPage.module.css";

type WorkoutFilterPanelProps = {
  filters: Filters;
  onTypeChange: (type: WorkoutType, selected: boolean) => void;
  onLevelChange: (level: SkillLevel) => void;
  onMinDurationChange: (duration: number) => void;
  onMaxDurationChange: (duration: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
};

export const WorkoutFilterPanel = ({
  filters,
  onTypeChange,
  onLevelChange,
  onMinDurationChange,
  onMaxDurationChange,
  onSubmit,
  onReset,
}: WorkoutFilterPanelProps) => (
  <form className={styles.filters} onSubmit={onSubmit}>
    <div className={styles.filterHeading}>
      <h2>Фильтры</h2>
      <SlidersHorizontal size={17} aria-hidden="true" />
    </div>

    <fieldset className={styles.filterGroup}>
      <legend>Тип тренировки</legend>
      {categoryOptions.map((option) => (
        <Checkbox
          key={option.value}
          className={styles.filterChoice}
          label={option.label}
          checked={filters.types.includes(option.value)}
          onChange={(event) => onTypeChange(option.value, event.target.checked)}
        />
      ))}
    </fieldset>

    <fieldset className={styles.filterGroup}>
      <legend>Уровень подготовки</legend>
      {levelOptions.map((option) => (
        <Radio
          key={option.value}
          className={styles.filterChoice}
          name="workout-level"
          value={option.value}
          label={option.label}
          checked={filters.level === option.value}
          onChange={() => onLevelChange(option.value)}
        />
      ))}
    </fieldset>

    <fieldset className={`${styles.filterGroup} ${styles.durationGroup}`}>
      <legend>Длительность</legend>
      <div className={styles.durationLabels}>
        <span>{filters.minDuration} мин</span>
        <span>{filters.maxDuration} мин</span>
      </div>
      <RangeSlider
        label="Минимальная длительность"
        min={5}
        max={filters.maxDuration}
        value={filters.minDuration}
        unit=" мин"
        onChange={onMinDurationChange}
      />
      <RangeSlider
        label="Максимальная длительность"
        min={filters.minDuration}
        max={60}
        value={filters.maxDuration}
        unit=" мин"
        onChange={onMaxDurationChange}
      />
      <span className={styles.durationHint}>От 5 до 60 минут</span>
    </fieldset>

    <Button className={styles.applyButton} variant="basic" type="submit">
      Применить
    </Button>
    <Button className={styles.resetButton} variant="text" onClick={onReset}>
      Сбросить всё
    </Button>
  </form>
);
