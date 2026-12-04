import type {
  SkillLevel,
  WorkoutType,
} from "../../../shared/ui/TrainingBadges";
import type { WorkoutItem } from "../../../entities/workout/model/workouts";

export type Filters = {
  types: WorkoutType[];
  level: SkillLevel;
  minDuration: number;
  maxDuration: number;
};

export type SortOrder = "popular" | "duration" | "calories";

export const isSortOrder = (value: string): value is SortOrder =>
  value === "popular" || value === "duration" || value === "calories";

export const initialFilters: Filters = {
  types: ["cardio", "strength", "yoga"],
  level: "any",
  minDuration: 10,
  maxDuration: 45,
};

export const categoryOptions: Array<{ value: WorkoutType; label: string }> = [
  { value: "cardio", label: "Кардио" },
  { value: "strength", label: "Силовая" },
  { value: "hiit", label: "ВИИТ" },
  { value: "yoga", label: "Йога" },
  { value: "pilates", label: "Пилатес" },
  { value: "stretching", label: "Стретчинг" },
];

export const levelOptions: Array<{ value: SkillLevel; label: string }> = [
  { value: "any", label: "Любой уровень" },
  { value: "beginner", label: "Начинающий" },
  { value: "intermediate", label: "Средний" },
  { value: "advanced", label: "Продвинутый" },
];

export const pageSize = 6;

export const matchesLevel = (workout: WorkoutItem, level: SkillLevel) =>
  level === "any" || workout.level === "any" || workout.level === level;

export const getWorkoutCountLabel = (count: number) =>
  count === 1
    ? "тренировка"
    : count > 1 && count < 5
      ? "тренировки"
      : "тренировок";
