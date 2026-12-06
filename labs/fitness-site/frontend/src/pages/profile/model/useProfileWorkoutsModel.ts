import { useState, type FormEvent } from "react";
import axios from "axios";
import { workoutTabs, type Workout } from "./profile";

type UseProfileWorkoutsModelOptions = {
  workouts: Workout[];
  onWorkoutCompleted: (workoutId: string) => void;
  onError: (message: string) => void;
};

export const useProfileWorkoutsModel = ({
  workouts,
  onWorkoutCompleted,
  onError,
}: UseProfileWorkoutsModelOptions) => {
  const [workoutTab, setWorkoutTab] =
    useState<(typeof workoutTabs)[number]["value"]>("upcoming");
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(
    null,
  );
  const [completionOpen, setCompletionOpen] = useState(false);
  const [feeling, setFeeling] = useState("energetic");
  const [isSaving, setIsSaving] = useState(false);

  const selectedWorkout = workouts.find(
    (workout) => workout.id === selectedWorkoutId,
  );
  const visibleWorkouts =
    workoutTab === "history"
      ? workouts.filter((workout) => workout.status === "completed")
      : workouts.filter((workout) => workout.status === "planned");

  const openCompletion = (workoutId: string) => {
    setSelectedWorkoutId(workoutId);
    setCompletionOpen(true);
    onError("");
  };

  const completeWorkout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedWorkout) return;
    setIsSaving(true);
    onError("");
    try {
      await axios.post(`/api/user-workouts/${selectedWorkout.id}/complete`, {
        resultNotes: feeling,
      });
      onWorkoutCompleted(selectedWorkout.id);
      setCompletionOpen(false);
    } catch (error) {
      console.error("Error completing workout:", error);
      onError("Не удалось сохранить завершение тренировки.");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    closeCompletion: () => setCompletionOpen(false),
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
  };
};
