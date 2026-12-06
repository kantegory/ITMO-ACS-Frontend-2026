import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "../../features/theme";
import { Button } from "../../shared/ui/Button";
import { Logo } from "../../shared/ui/Logo";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../entities/user";
import styles from "./navbar.module.css";

export const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.container}>
      <Logo />
      <nav
        id="primary-navigation"
        className={[styles.links, menuOpen ? styles.menuOpen : ""]
          .filter(Boolean)
          .join(" ")}
        aria-label="Основная навигация"
      >
        <NavLink
          to="/"
          end
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => (isActive ? styles.active : undefined)}
        >
          Главная
        </NavLink>
        <NavLink
          to="/workouts"
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => (isActive ? styles.active : undefined)}
        >
          Тренировки
        </NavLink>
        <NavLink
          to="/blog"
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => (isActive ? styles.active : undefined)}
        >
          Блог
        </NavLink>
      </nav>
      <div className={styles.buttons}>
        <ThemeToggle />
        {isAuthenticated ? (
          <>
            <Button
              className={styles.loginButton}
              text="Профиль"
              variant="text"
              onClick={() => navigate("/profile")}
            />
            <Button text="Выйти" variant="basic" onClick={logout} />
          </>
        ) : (
          <>
            <Button
              className={styles.loginButton}
              text="Вход"
              variant="text"
              onClick={() => navigate("/login")}
            />
            <Button
              className={styles.startButton}
              text="Начать бесплатно"
              variant="basic"
              onClick={() => navigate("/register")}
            />
          </>
        )}
        <button
          className={styles.menuToggle}
          type="button"
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
};
