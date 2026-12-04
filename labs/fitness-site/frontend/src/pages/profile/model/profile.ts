export type DashboardSection = "progress" | "workouts" | "add-progress";
export type WorkoutStatus = "planned" | "completed";
export type Workout = {
  id: string;
  title: string;
  date: string;
  status: WorkoutStatus;
  duration: number;
};

export type UserWorkoutRecord = {
  id: string;
  workoutId: string;
  status: "scheduled" | "completed";
  scheduledDate: string | null;
  completedAt: string | null;
};

export type ProgressRecord = {
  id: string;
  date: string;
  weightKg: number | null;
  heightCm: number | null;
};

export const workoutTabs = [
  { value: "upcoming", label: "Мои тренировки" },
  { value: "history", label: "История" },
] as const;

export type WorkoutTab = (typeof workoutTabs)[number]["value"];

export const sections: Array<{ id: DashboardSection; label: string }> = [
  { id: "progress", label: "Прогресс" },
  { id: "workouts", label: "Мои тренировки" },
  { id: "add-progress", label: "Добавить прогресс" },
];
