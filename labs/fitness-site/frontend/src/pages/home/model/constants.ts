export const workoutTabs = [
  { value: "all", label: "Все" },
  { value: "strength", label: "Силовая" },
  { value: "yoga", label: "Йога" },
  { value: "cardio", label: "Кардио" },
  { value: "stretching", label: "Растяжка" },
] as const;

export type WorkoutTab = (typeof workoutTabs)[number]["value"];

export const workoutPageSize = 3;
