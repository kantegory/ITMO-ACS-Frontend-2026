import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { useAuth, type User } from "../../../entities/user";
import {
  mapApiWorkout,
  type WorkoutApiRecord,
} from "../../../entities/workout/model/workouts";
import {
  type DashboardSection,
  type ProgressRecord,
  type UserWorkoutRecord,
  type Workout,
} from "./profile";

export const useProfilePageModel = () => {
  const { user, setUser } = useAuth();
  const [activeSection, setActiveSection] =
    useState<DashboardSection>("progress");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [progressSaved, setProgressSaved] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    const userId = encodeURIComponent(user.id);
    Promise.all([
      axios.get<UserWorkoutRecord[]>(`/api/user-workouts?userId=${userId}`, {
        signal: controller.signal,
      }),
      axios.get<WorkoutApiRecord[]>("/api/workouts", {
        signal: controller.signal,
      }),
      axios.get<ProgressRecord[]>(`/api/progress?userId=${userId}`, {
        signal: controller.signal,
      }),
    ])
      .then(([assignments, workoutResponse, progressResponse]) => {
        const workoutById = new Map(
          workoutResponse.data.map((record) => [
            record.id,
            mapApiWorkout(record),
          ]),
        );
        setWorkouts(
          assignments.data.flatMap((assignment) => {
            const workout = workoutById.get(assignment.workoutId);
            if (!workout) return [];
            const date = assignment.completedAt ?? assignment.scheduledDate;
            return [
              {
                id: assignment.id,
                title: workout.title,
                date: date
                  ? new Date(date).toLocaleString("ru-RU")
                  : "Дата не указана",
                status:
                  assignment.status === "completed" ? "completed" : "planned",
                duration: workout.duration,
              },
            ];
          }),
        );
        setProgress(progressResponse.data);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Error loading profile data:", error);
        setProfileError("Не удалось загрузить данные профиля.");
      });
    return () => controller.abort();
  }, [user]);

  const saveProgress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const formData = new FormData(event.currentTarget);
    const heightValue = String(formData.get("heightCm") ?? "").trim();
    const payload = {
      userId: user.id,
      date: formData.get("date"),
      weightKg: Number(formData.get("weightKg")),
      heightCm: heightValue ? Number(heightValue) : null,
    };
    setIsSaving(true);
    setProfileError("");
    try {
      const { data } = await axios.post<ProgressRecord>(
        "/api/progress",
        payload,
      );
      setProgress((records) => [data, ...records]);
      setProgressSaved(true);
    } catch (error) {
      console.error("Error saving progress:", error);
      setProfileError("Не удалось сохранить прогресс.");
    } finally {
      setIsSaving(false);
    }
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const formData = new FormData(event.currentTarget);
    setIsSaving(true);
    setProfileError("");
    try {
      const { data } = await axios.patch<User>(
        `/api/users/${encodeURIComponent(user.id)}/profile`,
        {
          displayName: formData.get("displayName"),
          age: Number(formData.get("age")),
          heightCm: Number(formData.get("heightCm")),
        },
      );
      setUser(data);
      setEditOpen(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      setProfileError("Не удалось обновить профиль.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleWorkoutCompleted = (workoutId: string) => {
    setWorkouts((currentWorkouts) =>
      currentWorkouts.map((workout) =>
        workout.id === workoutId
          ? {
              ...workout,
              status: "completed",
              date: new Date().toLocaleString("ru-RU"),
            }
          : workout,
      ),
    );
  };

  const latestWeight = progress.find(
    (record) => record.weightKg !== null,
  )?.weightKg;
  const latestHeight = progress.find(
    (record) => record.heightCm !== null,
  )?.heightCm;
  const completedCount = workouts.filter(
    ({ status }) => status === "completed",
  ).length;
  const todayInputDate = new Date().toISOString().slice(0, 10);

  return {
    activeSection,
    completedCount,
    editOpen,
    handleWorkoutCompleted,
    isSaving,
    latestHeight,
    latestWeight,
    profileError,
    progress,
    progressSaved,
    saveProfile,
    saveProgress,
    setActiveSection,
    setEditOpen,
    setProfileError,
    todayInputDate,
    user,
    workouts,
  };
};
