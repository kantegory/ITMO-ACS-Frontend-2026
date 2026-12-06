import { useCallback, useState, type FormEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../entities/user";

export const useRegistrationModel = () => {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const updatePassword = (value: string) => {
    setPassword(value);
    setPasswordError("");
  };

  const updatePasswordConfirmation = (value: string) => {
    setPasswordConfirmation(value);
    setPasswordError("");
  };

  const closeToast = useCallback(() => setShowToast(false), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowToast(false);

    if (password !== passwordConfirmation) {
      setPasswordError("Пароли не совпадают.");
      return;
    }

    setPasswordError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const age = String(formData.get("age") ?? "");
    const heightCm = String(formData.get("height") ?? "");
    const email = String(formData.get("email") ?? "");
    try {
      await axios.post("/api/auth/register", {
        email,
        password,
        displayName: formData.get("name"),
        ...(age ? { age: Number(age) } : {}),
        ...(heightCm ? { heightCm: Number(heightCm) } : {}),
      });
      await login(email, password);
      navigate("/profile", { replace: true });
    } catch (error) {
      console.error("Registration failed:", error);
      setToastMessage(
        axios.isAxiosError(error) && error.response?.status === 409
          ? "Аккаунт с таким email уже существует."
          : "Не удалось создать аккаунт. Проверьте, что backend запущен, и попробуйте ещё раз.",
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
    password,
    passwordConfirmation,
    passwordError,
    showToast,
    toastMessage,
    updatePassword,
    updatePasswordConfirmation,
  };
};
