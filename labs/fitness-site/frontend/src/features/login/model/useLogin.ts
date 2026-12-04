import { useCallback, useState, type FormEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../entities/user";

export const useLogin = () => {
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const closeToast = useCallback(() => setShowToast(false), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowToast(false);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      await login(
        String(formData.get("email") ?? ""),
        String(formData.get("password") ?? ""),
      );
      navigate("/profile", { replace: true });
    } catch (error) {
      console.error("Login failed:", error);
      setToastMessage(
        axios.isAxiosError(error) && error.response?.status === 401
          ? "Неверный email или пароль."
          : "Не удалось войти. Проверьте, что backend запущен, и попробуйте ещё раз.",
      );
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    closeToast,
    handleSubmit,
    isSubmitting,
    showToast,
    toastMessage,
  };
};
