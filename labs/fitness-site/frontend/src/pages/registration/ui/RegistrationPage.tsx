import { useCallback, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import Mascot from "../../../assets/images/mascot-hello.webp";
import {
  Modal,
  PasswordInput,
  Button,
  TextInput,
  Toast,
} from "../../../shared/ui";
import { Navbar } from "../../../widgets/header";
import {
  legalContent,
  legalTitles,
  type LegalDocument,
} from "../model/legalDocuments";
import { useRegistrationModel } from "../../../features/registration";
import styles from "./registrationPage.module.css";

export const RegistrationPage = () => {
  const [legalDocument, setLegalDocument] = useState<LegalDocument | null>(
    null,
  );
  const {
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
  } = useRegistrationModel();
  const closeModal = useCallback(() => setLegalDocument(null), []);

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.content}>
          <section
            className={styles.intro}
            aria-labelledby="registration-title"
          >
            <h1 id="registration-title">Ваш путь к себе начинается здесь.</h1>
            <p className={styles.introText}>
              Создайте бесплатный профиль, отметьте свои привычки и начните
              замечать перемены.
            </p>
            <div className={styles.introVisual}>
              <ul className={styles.benefits}>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Сохраняйте любимые тренировки
                </li>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Следите за прогрессом без давления
                </li>
                <li>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Создавайте план в своём ритме
                </li>
              </ul>

              <img
                className={styles.photo}
                src={Mascot}
                alt="Спортсменка после тренировки"
              />
            </div>
          </section>

          <section
            className={styles.card}
            aria-labelledby="registration-form-title"
          >
            <div className={styles.cardHeading}>
              <h2 id="registration-form-title">Зарегистрироваться</h2>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <TextInput
                label="Имя"
                className={styles.compactInput}
                type="text"
                name="name"
                placeholder="Ваше имя"
                autoComplete="name"
                required
              />

              <TextInput
                label="Email"
                className={styles.compactInput}
                type="email"
                name="email"
                placeholder="name@example.com"
                autoComplete="email"
                required
              />

              <PasswordInput
                label="Пароль"
                className={styles.compactInput}
                name="password"
                placeholder="Создайте пароль"
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(event) => updatePassword(event.target.value)}
                required
              />

              <PasswordInput
                label="Повторите пароль"
                className={styles.compactInput}
                name="passwordConfirmation"
                placeholder="Повторите пароль"
                autoComplete="new-password"
                minLength={8}
                value={passwordConfirmation}
                onChange={(event) =>
                  updatePasswordConfirmation(event.target.value)
                }
                error={passwordError}
                required
              />

              <div className={styles.profileFields}>
                <TextInput
                  label="Возраст, лет"
                  className={styles.compactInput}
                  type="number"
                  name="age"
                  placeholder="Например, 28"
                  min={14}
                  max={120}
                  inputMode="numeric"
                />
                <TextInput
                  label="Рост, см"
                  className={styles.compactInput}
                  type="number"
                  name="height"
                  placeholder="Например, 168"
                  min={100}
                  max={250}
                  inputMode="numeric"
                />
              </div>

              <Button
                className={styles.submitButton}
                type="submit"
                variant="basic"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Создаём аккаунт…" : "Создать аккаунт"}{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </form>

            <p className={styles.loginPrompt}>
              Уже с нами? <Link to="/login">Войти</Link>
            </p>
          </section>
        </div>
      </main>
      <footer className={styles.footer}>© 2026 FitLife</footer>
      <Modal
        title={legalDocument ? legalTitles[legalDocument] : ""}
        open={legalDocument !== null}
        onClose={closeModal}
      >
        {legalDocument && <p>{legalContent[legalDocument]}</p>}
      </Modal>
      {showToast && (
        <Toast message={toastMessage} variant="error" onClose={closeToast} />
      )}
    </div>
  );
};
