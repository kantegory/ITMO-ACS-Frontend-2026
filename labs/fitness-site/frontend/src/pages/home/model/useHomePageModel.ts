import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  blogCardCategoryLabels,
  getBlogPostImage,
  getReadingTimeMinutes,
  type BlogPostRecord,
} from "../../../entities/article/model/blogPost";
import {
  mapApiWorkout,
  type WorkoutApiRecord,
  type WorkoutItem,
} from "../../../entities/workout/model/workouts";
import { workoutPageSize, type WorkoutTab } from "./constants";

export const useHomePageModel = () => {
  const [workouts, setWorkouts] = useState<WorkoutItem[]>([]);
  const [articles, setArticles] = useState<BlogPostRecord[]>([]);
  const [selectedType, setSelectedType] = useState<WorkoutTab>("all");
  const [search, setSearch] = useState("");
  const [maxDuration, setMaxDuration] = useState(45);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get<WorkoutApiRecord[]>("/api/workouts", { signal: controller.signal })
      .then(({ data }) => setWorkouts(data.map(mapApiWorkout)))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Error fetching home workouts:", error);
        }
      });
    axios
      .get<BlogPostRecord[]>("/api/blog/posts", {
        signal: controller.signal,
      })
      .then(({ data }) => setArticles(data))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Error fetching home articles:", error);
        }
      });
    return () => controller.abort();
  }, []);

  const filteredWorkouts = useMemo(
    () =>
      workouts.filter((workout) => {
        const matchesType =
          selectedType === "all" || workout.type === selectedType;
        const matchesSearch = workout.title
          .toLocaleLowerCase("ru")
          .includes(search.trim().toLocaleLowerCase("ru"));
        return matchesType && matchesSearch && workout.duration <= maxDuration;
      }),
    [workouts, selectedType, search, maxDuration],
  );
  const pageCount = Math.ceil(filteredWorkouts.length / workoutPageSize);
  const visibleWorkouts = filteredWorkouts.slice(
    (page - 1) * workoutPageSize,
    page * workoutPageSize,
  );
  const featuredArticles = useMemo(
    () =>
      articles.slice(0, 3).map((article) => ({
        article,
        categoryLabel: blogCardCategoryLabels[article.category],
        date: new Date(article.createdAt).toLocaleDateString("ru-RU"),
        imageSrc: getBlogPostImage(article),
        readTime: getReadingTimeMinutes(article.content),
      })),
    [articles],
  );

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const changeType = (value: WorkoutTab) => {
    setSelectedType(value);
    setPage(1);
  };

  const changeMaxDuration = (value: number) => {
    setMaxDuration(value);
    setPage(1);
  };

  const resetWorkoutFilters = () => {
    setSelectedType("all");
    setSearch("");
    setMaxDuration(45);
    setPage(1);
  };

  return {
    articles,
    changeMaxDuration,
    changeSearch,
    changeType,
    featuredArticles,
    maxDuration,
    page,
    pageCount,
    resetWorkoutFilters,
    search,
    selectedType,
    setPage,
    visibleWorkouts,
  };
};
