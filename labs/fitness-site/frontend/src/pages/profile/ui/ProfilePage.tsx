import { Check, CheckCircle2, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { MetricCard } from "../../../entities/metric/ui/MetricCard/MetricCard";
import { ThemeToggle } from "../../../features/theme";
import { Avatar, Button, Logo } from "../../../shared/ui";
import { WeightProgressChart } from "../../../widgets/weight-progress-chart";
import { sections } from "../model/profile";
import { ProfileWorkoutSection } from "./ProfileWorkoutSection";
import { useProfilePageModel } from "../model/useProfilePageModel";
import athletePortrait from "../../../assets/images/Athlete.webp";
import styles from "./profilePage.module.css";

export const ProfilePage = () => {
  const {
    activeSection,
    completedCount,
    editOpen,
    handleWorkoutCompleted,
    isSaving,
    latestHeight,
    latestWeight,
    profileError,
    progress,
    progressSaved,
    saveProfile,
    saveProgress,
    setActiveSection,
    setEditOpen,
    setProfileError,
    todayInputDate,
    user,
    workouts,
  } = useProfilePageModel();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Logo />
          <nav className={styles.mainNav} aria-label="Основная навигация">
            <Link to="/">Главная</Link>
            <Link to="/#workouts">Тренировки</Link>
            <Link to="/#articles">Блог</Link>
          </nav>
          <ThemeToggle />
          <div className={styles.account}>
            <Avatar
              name={user?.displayName ?? "Пользователь"}
              imageSrc={athletePortrait}
            />
            <span>{user?.displayName}</span>
          </div>
        </div>
      </header>

      <main>
        <section
          className={styles.profileIntro}
          aria-labelledby="profile-title"
        >
          <div className={styles.greeting}>
            <Avatar
              name={user?.displayName ?? "Пользователь"}
              imageSrc={athletePortrait}
            />
            <div>
              <span className={styles.eyebrow}>Ваш личный ритм</span>
              <h1 id="profile-title">Привет, {user?.displayName}!</h1>
              <p>
                {user?.profile.age
                  ? `${user.profile.age} лет`
                  : "Возраст не указан"}
                {" · "}
                {user?.profile.heightCm
                  ? `${user.profile.heightCm} см`
                  : "Рост не указан"}
              </p>
            </div>
          </div>
          <Button
            variant="contoured"
            className={styles.editButton}
            onClick={() => setEditOpen((open) => !open)}
          >
            {editOpen ? "Отменить" : "Редактировать профиль"}
            {!editOpen && <Pencil size={15} />}
          </Button>
        </section>
        {editOpen && (
          <form className={styles.progressForm} onSubmit={saveProfile}>
            <label className={styles.field}>
              <span>Имя</span>
              <input
                name="displayName"
                defaultValue={user?.displayName}
                required
              />
            </label>
            <div className={styles.measurements}>
              <label className={styles.field}>
                <span>Возраст</span>
                <input
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  defaultValue={user?.profile.age ?? ""}
                  required
                />
              </label>
              <label className={styles.field}>
                <span>Рост, см</span>
                <input
                  name="heightCm"
                  type="number"
                  min="1"
                  max="250"
                  defaultValue={user?.profile.heightCm ?? ""}
                  required
                />
              </label>
            </div>
            <Button variant="basic" type="submit" disabled={isSaving}>
              Сохранить профиль
            </Button>
          </form>
        )}
        {profileError && <p role="alert">{profileError}</p>}

        <nav
          className={styles.sectionNav}
          aria-label="Разделы личного кабинета"
        >
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={
                activeSection === section.id ? styles.sectionNavActive : ""
              }
              aria-current={
                activeSection === section.id ? "location" : undefined
              }
              onClick={() => setActiveSection(section.id)}
            >
              {section.label}
            </a>
          ))}
        </nav>

        <section
          id="progress"
          className={styles.progressSection}
          aria-labelledby="progress-title"
        >
          <div className={styles.contentWidth}>
            <header className={styles.sectionHeader}>
              <h2 id="progress-title">Маленькие шаги. Заметные перемены.</h2>
              <p>Ваш прогресс за последние 30 дней.</p>
            </header>

            <div className={styles.metrics}>
              <MetricCard
                label="Текущий вес"
                value={latestWeight?.toString().replace(".", ",") ?? "—"}
                unit="кг"
                change={`${progress.length} измерений`}
              />
              <MetricCard
                label="Тренировки"
                value={String(completedCount)}
                unit="занятий"
                change={`${workouts.length} всего в плане`}
              />
              <MetricCard
                label="Рост"
                value={
                  latestHeight?.toString() ??
                  String(user?.profile.heightCm ?? "—")
                }
                unit="см"
                change="Последнее измерение"
              />
            </div>

            <WeightProgressChart records={progress} />
          </div>
        </section>

        <ProfileWorkoutSection
          workouts={workouts}
          onWorkoutCompleted={handleWorkoutCompleted}
          onError={setProfileError}
        />

        <section
          id="add-progress"
          className={styles.addProgressSection}
          aria-labelledby="add-progress-title"
        >
          <div className={styles.addProgressLayout}>
            <div className={styles.addProgressCopy}>
              <span className={styles.sectionKicker}>Добавить прогресс</span>
              <h2 id="add-progress-title">Сохраните свой результат</h2>
              <p>
                Заполняйте показатели раз в неделю, примерно в одно и то же
                время. Это поможет увидеть реальную динамику.
              </p>
              <span className={styles.privateNote}>
                <CheckCircle2 size={15} />
                Эти данные видны только вам.
              </span>
            </div>
            <form className={styles.progressForm} onSubmit={saveProgress}>
              <label className={styles.field}>
                <span>Дата измерения</span>
                <input
                  type="date"
                  name="date"
                  defaultValue={todayInputDate}
                  required
                />
              </label>
              <div className={styles.measurements}>
                <label className={styles.field}>
                  <span>Вес, кг</span>
                  <input
                    name="weightKg"
                    type="number"
                    min="1"
                    max="300"
                    step="0.1"
                    defaultValue={latestWeight ?? ""}
                    required
                  />
                </label>
                <label className={styles.field}>
                  <span>Рост, см</span>
                  <input
                    name="heightCm"
                    type="number"
                    min="1"
                    max="250"
                    step="1"
                    defaultValue={user?.profile.heightCm ?? ""}
                  />
                </label>
              </div>
              <label className={styles.field}>
                <span>Заметка о самочувствии</span>
                <textarea defaultValue="Больше энергии, легче просыпаться утром." />
              </label>
              <Button
                variant="basic"
                className={styles.saveButton}
                type="submit"
                disabled={isSaving}
              >
                Сохранить прогресс <Check size={16} />
              </Button>
              {progressSaved && (
                <p className={styles.formSuccess} role="status">
                  Результат сохранён.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>© 2026 FitLife</span>
        <a href="mailto:hello@fitlife.ru">Поддержка</a>
        <a href="#privacy">Конфиденциальность</a>
      </footer>
    </div>
  );
};
