import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./routing/ProtectedRoute";

const ArticlePage = lazy(() =>
  import("../pages/article").then((module) => ({
    default: module.ArticlePage,
  })),
);
const BlogPage = lazy(() =>
  import("../pages/blog").then((module) => ({ default: module.BlogPage })),
);
const HomePage = lazy(() =>
  import("../pages/home").then((module) => ({ default: module.HomePage })),
);
const LoginPage = lazy(() =>
  import("../pages/login").then((module) => ({ default: module.LoginPage })),
);
const ProfilePage = lazy(() =>
  import("../pages/profile").then((module) => ({
    default: module.ProfilePage,
  })),
);
const RegistrationPage = lazy(() =>
  import("../pages/registration").then((module) => ({
    default: module.RegistrationPage,
  })),
);
const WorkoutDetailPage = lazy(() =>
  import("../pages/workout-detail").then((module) => ({
    default: module.WorkoutDetailPage,
  })),
);
const WorkoutSearchPage = lazy(() =>
  import("../pages/workout-search").then((module) => ({
    default: module.WorkoutSearchPage,
  })),
);

export function AppRouter() {
  return (
    <Suspense fallback={<div role="status">Загружаем страницу…</div>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="/workouts" element={<WorkoutSearchPage />} />
        <Route path="/workouts/:workoutSlug" element={<WorkoutDetailPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:articleSlug" element={<ArticlePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
