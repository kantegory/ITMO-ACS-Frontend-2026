import { Navigate, Route, Routes } from "react-router-dom";
import { ArticlePage } from "../pages/article";
import { BlogPage } from "../pages/blog";
import { HomePage } from "../pages/home";
import { LoginPage } from "../pages/login";
import { ProfilePage } from "../pages/profile";
import { RegistrationPage } from "../pages/registration";
import { WorkoutDetailPage } from "../pages/workout-detail";
import { WorkoutSearchPage } from "../pages/workout-search";
import { ProtectedRoute } from "./routing/ProtectedRoute";

export function AppRouter() {
  return (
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
  );
}
