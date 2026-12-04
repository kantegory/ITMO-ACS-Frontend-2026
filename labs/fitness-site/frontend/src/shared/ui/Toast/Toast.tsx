import { useEffect } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import styles from "./toast.module.css";

export type ToastProps = {
  message: string;
  variant?: "success" | "error";
  onClose: () => void;
  duration?: number;
};

export const Toast = ({
  message,
  variant = "success",
  onClose,
  duration = 5000,
}: ToastProps) => {
  useEffect(() => {
    const timeoutId = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timeoutId);
  }, [duration, onClose]);

  const Icon = variant === "success" ? CheckCircle2 : XCircle;

  return (
    <div
      className={styles.toast}
      data-variant={variant}
      role={variant === "error" ? "alert" : "status"}
    >
      <Icon size={20} aria-hidden="true" />
      <span>{message}</span>
      <button
        className={styles.close}
        type="button"
        onClick={onClose}
        aria-label="Закрыть уведомление"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
};
