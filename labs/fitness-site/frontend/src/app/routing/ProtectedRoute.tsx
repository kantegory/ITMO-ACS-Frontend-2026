import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../entities/user";

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div>Загрузка...</div>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
