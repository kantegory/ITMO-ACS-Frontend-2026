import { useEffect, useMemo, useState, type FormEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../entities/user";
import {
  mapApiWorkout,
  workoutSearchItems,
  type WorkoutApiRecord,
  type WorkoutItem,
} from "../../../entities/workout/model/workouts";
import { buildWorkoutPresentation, trainer } from "./workoutPresentation";

type WorkoutLookupResult =
  | { slug: string; status: "found"; workout: WorkoutItem }
  | { slug: string; status: "notFound" | "error" };

const toLocalDateInputValue = (date: Date) => {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 10);
};

export const useWorkoutDetailModel = (workoutSlug: string | undefined) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scheduleOpen, setScheduleOpen] = useState(true);
  const [scheduleSaved, setScheduleSaved] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [isScheduling, setIsScheduling] = useState(false);
  const [relatedWorkouts, setRelatedWorkouts] = useState<WorkoutItem[]>([]);
  const [lookupResult, setLookupResult] = useState<WorkoutLookupResult | null>(
    null,
  );

  const staticWorkout = workoutSearchItems.find(
    (item) => item.slug === workoutSlug,
  );
  const currentLookup =
    lookupResult?.slug === workoutSlug ? lookupResult : null;
  const apiWorkout =
    currentLookup?.status === "found" ? currentLookup.workout : null;
  const workout = staticWorkout ?? apiWorkout;
  const detailLoading =
    Boolean(workoutSlug) && !staticWorkout && !currentLookup;
  const detailError = currentLookup?.status === "error";

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get<WorkoutApiRecord[]>("/api/workouts", { signal: controller.signal })
      .then(({ data }) => setRelatedWorkouts(data.map(mapApiWorkout)))
      .catch((error: unknown) => {
        if (controller.signal.aborted || axios.isCancel(error)) return;
        console.error("Error fetching recommended workouts:", error);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!workoutSlug || staticWorkout) return;

    const controller = new AbortController();
    axios
      .get<WorkoutApiRecord>(
        `/api/workouts/${encodeURIComponent(workoutSlug)}`,
        { signal: controller.signal },
      )
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setLookupResult({
            slug: workoutSlug,
            status: "found",
            workout: mapApiWorkout(data),
          });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || axios.isCancel(error)) return;
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setLookupResult({ slug: workoutSlug, status: "notFound" });
          return;
        }
        console.error("Error fetching workout:", error);
        setLookupResult({ slug: workoutSlug, status: "error" });
      });

    return () => controller.abort();
  }, [staticWorkout, workoutSlug]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minScheduleDate = toLocalDateInputValue(new Date());
  const defaultScheduleDate = toLocalDateInputValue(tomorrow);

  const recommendations = useMemo(
    () =>
      relatedWorkouts.filter((item) => item.slug !== workout?.slug).slice(0, 3),
    [relatedWorkouts, workout?.slug],
  );
  const presentation = workout ? buildWorkoutPresentation(workout) : null;

  const openSchedule = () => {
    setScheduleOpen(true);
    setScheduleSaved(false);
  };

  const closeSchedule = () => setScheduleOpen(false);
  const resetScheduleSaved = () => setScheduleSaved(false);

  const addToPlan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    if (!workout) return;
    const formData = new FormData(event.currentTarget);
    const date = String(formData.get("date"));
    const time = String(formData.get("time"));
    setIsScheduling(true);
    setScheduleError("");
    try {
      await axios.post("/api/user-workouts/assign", {
        userId: user.id,
        workoutId: workout.slug,
        scheduledDate: new Date(`${date}T${time}`).toISOString(),
      });
      setScheduleSaved(true);
    } catch (error) {
      console.error("Error adding workout to plan:", error);
      setScheduleError("Не удалось добавить тренировку в план.");
    } finally {
      setIsScheduling(false);
    }
  };

  return {
    addToPlan,
    closeSchedule,
    defaultScheduleDate,
    detailError,
    detailLoading,
    isScheduling,
    minScheduleDate,
    openSchedule,
    presentation,
    recommendations,
    scheduleError,
    scheduleOpen,
    scheduleSaved,
    resetScheduleSaved,
    trainer,
    user,
    workout,
  };
};
