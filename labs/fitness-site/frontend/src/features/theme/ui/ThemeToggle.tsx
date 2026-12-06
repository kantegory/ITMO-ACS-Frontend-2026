import { Moon, Sun } from "lucide-react";
import { useTheme } from "../model/useTheme";
import styles from "./themeToggle.module.css";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <button
      className={styles.toggle}
      type="button"
      aria-label={`Включить ${nextTheme === "dark" ? "тёмную" : "светлую"} тему`}
      aria-pressed={theme === "dark"}
      title={`Включить ${nextTheme === "dark" ? "тёмную" : "светлую"} тему`}
      onClick={toggleTheme}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};
