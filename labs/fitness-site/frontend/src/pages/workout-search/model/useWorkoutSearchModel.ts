import { useEffect, useMemo, useState, type FormEvent } from "react";
import axios from "axios";
import {
  mapApiWorkout,
  type WorkoutApiRecord,
  type WorkoutItem,
} from "../../../entities/workout/model/workouts";
import type {
  SkillLevel,
  WorkoutType,
} from "../../../shared/ui/TrainingBadges";
import {
  initialFilters,
  matchesLevel,
  pageSize,
  type Filters,
  type SortOrder,
} from "./filters";

export const useWorkoutSearchModel = () => {
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [searchValue, setSearchValue] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("popular");
  const [page, setPage] = useState(1);
  const [workouts, setWorkouts] = useState<WorkoutItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get<WorkoutApiRecord[]>("/api/workouts", { signal: controller.signal })
      .then(({ data }) => setWorkouts(data.map(mapApiWorkout)))
      .catch((error: unknown) => {
        if (controller.signal.aborted || axios.isCancel(error)) return;
        console.error("Error fetching workouts:", error);
        setLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filteredWorkouts = useMemo(() => {
    const query = appliedSearch.trim().toLocaleLowerCase("ru");
    const filtered = workouts.filter((workout) => {
      const matchesType =
        appliedFilters.types.length === 0 ||
        appliedFilters.types.includes(workout.type);
      const matchesSearch = workout.title
        .toLocaleLowerCase("ru")
        .includes(query);
      const matchesDuration =
        workout.duration >= appliedFilters.minDuration &&
        workout.duration <= appliedFilters.maxDuration;

      return (
        matchesType &&
        matchesLevel(workout, appliedFilters.level) &&
        matchesSearch &&
        matchesDuration
      );
    });

    return filtered.sort((first, second) => {
      if (sortOrder === "duration") return first.duration - second.duration;
      if (sortOrder === "calories")
        return (second.calories ?? 0) - (first.calories ?? 0);
      return (second.popularity ?? 0) - (first.popularity ?? 0);
    });
  }, [workouts, appliedFilters, appliedSearch, sortOrder]);

  const pageCount = Math.ceil(filteredWorkouts.length / pageSize);
  const durationIsFiltered =
    appliedFilters.minDuration > 5 || appliedFilters.maxDuration < 60;
  const visibleWorkouts = filteredWorkouts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedFilters({ ...draftFilters, types: [...draftFilters.types] });
    setPage(1);
  };

  const searchWorkouts = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedSearch(searchValue);
    setPage(1);
  };

  const resetFilters = () => {
    const resetState: Filters = {
      types: [],
      level: "any",
      minDuration: 5,
      maxDuration: 60,
    };
    setDraftFilters(resetState);
    setAppliedFilters(resetState);
    setSearchValue("");
    setAppliedSearch("");
    setPage(1);
  };

  const removeType = (type: WorkoutType) => {
    const remove = (filters: Filters): Filters => ({
      ...filters,
      types: filters.types.filter((selectedType) => selectedType !== type),
    });
    setDraftFilters(remove);
    setAppliedFilters(remove);
    setPage(1);
  };

  const removeLevel = () => {
    setDraftFilters((current) => ({ ...current, level: "any" }));
    setAppliedFilters((current) => ({ ...current, level: "any" }));
    setPage(1);
  };

  const removeDuration = () => {
    const remove = (filters: Filters): Filters => ({
      ...filters,
      minDuration: 5,
      maxDuration: 60,
    });
    setDraftFilters(remove);
    setAppliedFilters(remove);
    setPage(1);
  };

  const removeSearch = () => {
    setSearchValue("");
    setAppliedSearch("");
    setPage(1);
  };

  const changeSortOrder = (order: SortOrder) => {
    setSortOrder(order);
    setPage(1);
  };

  const toggleDraftType = (type: WorkoutType, selected: boolean) => {
    setDraftFilters((current) => ({
      ...current,
      types: selected
        ? [...current.types, type]
        : current.types.filter((selectedType) => selectedType !== type),
    }));
  };

  const changeDraftLevel = (level: SkillLevel) => {
    setDraftFilters((current) => ({ ...current, level }));
  };

  const changeDraftMinDuration = (minDuration: number) => {
    setDraftFilters((current) => ({ ...current, minDuration }));
  };

  const changeDraftMaxDuration = (maxDuration: number) => {
    setDraftFilters((current) => ({ ...current, maxDuration }));
  };

  return {
    appliedFilters,
    appliedSearch,
    applyFilters,
    changeSortOrder,
    changeDraftLevel,
    changeDraftMaxDuration,
    changeDraftMinDuration,
    draftFilters,
    durationIsFiltered,
    filteredWorkouts,
    isLoading,
    loadError,
    page,
    pageCount,
    removeDuration,
    removeLevel,
    removeSearch,
    removeType,
    resetFilters,
    searchValue,
    searchWorkouts,
    setDraftFilters,
    setPage,
    setSearchValue,
    sortOrder,
    toggleDraftType,
    visibleWorkouts,
  };
};
