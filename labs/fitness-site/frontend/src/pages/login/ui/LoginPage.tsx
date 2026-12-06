import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Mascot from "../../../assets/images/mascot-hello.webp";
import { Button } from "../../../shared/ui/Button";
import { PasswordInput, TextInput, Toast } from "../../../shared/ui";
import { Navbar } from "../../../widgets/header";
import { useLogin } from "../../../features/login";
import styles from "./loginPage.module.css";

export const LoginPage = () => {
  const { closeToast, handleSubmit, isSubmitting, showToast, toastMessage } =
    useLogin();

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.content}>
          <section className={styles.welcome} aria-labelledby="welcome-title">
            <img
              className={styles.photo}
              src={Mascot}
              alt="Спортсменка после тренировки"
            />
          </section>

          <section className={styles.card} aria-labelledby="login-title">
            <div className={styles.cardHeading}>
              <h2 id="login-title">Войти</h2>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <TextInput
                label="Email"
                className={styles.input}
                type="email"
                name="email"
                placeholder="name@example.com"
                autoComplete="email"
                required
              />

              <PasswordInput
                label="Пароль"
                className={styles.input}
                name="password"
                placeholder="Введите пароль"
                autoComplete="current-password"
                required
              />

              <Button
                className={styles.submitButton}
                type="submit"
                variant="basic"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Входим…" : "Войти"}{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </form>

            <div className={styles.signup}>
              <span>Ещё нет аккаунта?</span>
              <Link className={styles.signupButton} to="/register">
                Создать аккаунт
              </Link>
            </div>
          </section>
        </div>
      </main>
      <footer className={styles.footer}>
        <span>© 2026 FitLife</span>
      </footer>
      {showToast && (
        <Toast message={toastMessage} variant="error" onClose={closeToast} />
      )}
    </div>
  );
};
