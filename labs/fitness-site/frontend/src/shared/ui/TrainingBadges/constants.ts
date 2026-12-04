import type { BadgeProps } from "../Badge";
import type { SkillLevel, StatusType, WorkoutType } from "./types";

export const WORKOUT_LABEL: Record<WorkoutType, string> = {
  cardio: "Кардио",
  strength: "Силовая",
  hiit: "ВИИТ",
  yoga: "Йога",
  pilates: "Пилатес",
  stretching: "Стретчинг",
};

export const WORKOUT_TONE: Record<WorkoutType, BadgeProps["tone"]> = {
  cardio: "blue",
  strength: "green",
  hiit: "orange",
  yoga: "green",
  pilates: "neutral",
  stretching: "blue",
};

export const LEVEL_LABEL: Record<SkillLevel, string> = {
  beginner: "Начинающий",
  intermediate: "Средний",
  advanced: "Продвинутый",
  any: "Любой уровень",
};

export const LEVEL_TONE: Record<SkillLevel, BadgeProps["tone"]> = {
  beginner: "green",
  intermediate: "blue",
  advanced: "orange",
  any: "neutral",
};

export const STATUS_LABEL: Record<StatusType, string> = {
  scheduled: "Запланирована",
  completed: "Завершена",
  error: "Ошибка",
};

export const STATUS_TONE: Record<StatusType, BadgeProps["tone"]> = {
  scheduled: "blue",
  completed: "success",
  error: "error",
};
