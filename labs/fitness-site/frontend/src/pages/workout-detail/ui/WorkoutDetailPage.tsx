import { useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  Play,
  X,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { WorkoutCard } from "../../../entities/workout/ui/WorkoutCard/WorkoutCard";
import {
  Badge,
  Button,
  Checkbox,
  Modal,
  SkillLevelBadge,
  WorkoutTypeBadge,
} from "../../../shared/ui";
import { Navbar } from "../../../widgets/header";
import { Footer } from "../../../widgets/footer";
import { WorkoutPlanSection } from "./WorkoutPlanSection";
import { useWorkoutDetailModel } from "../model/useWorkoutDetailModel";
import styles from "./workoutDetailPage.module.css";

export const WorkoutDetailPage = () => {
  const { workoutSlug } = useParams();
  const navigate = useNavigate();
  const scheduleDateRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const {
    addToPlan,
    closeSchedule,
    defaultScheduleDate,
    detailError,
    detailLoading,
    isScheduling,
    minScheduleDate,
    openSchedule,
    presentation,
    recommendations,
    resetScheduleSaved,
    scheduleError,
    scheduleOpen,
    scheduleSaved,
    trainer,
    user,
    workout,
  } = useWorkoutDetailModel(workoutSlug);

  if (!workout || !presentation) {
    return (
      <>
        <Navbar />
        <main className={styles.notFound}>
          <h1>
            {detailLoading
              ? "Загружаем тренировку…"
              : detailError
                ? "Не удалось загрузить тренировку"
                : "Тренировка не найдена"}
          </h1>
          <p>
            {detailLoading
              ? "Пожалуйста, подождите."
              : detailError
                ? "Проверьте соединение с backend и попробуйте ещё раз."
                : "Похоже, ссылка устарела. Выберите занятие из каталога."}
          </p>
          <Button variant="basic" onClick={() => navigate("/workouts")}>
            <ArrowLeft size={16} /> К каталогу тренировок
          </Button>
        </main>
        <Footer />
      </>
    );
  }

  const handleOpenSchedule = () => {
    openSchedule();
    window.setTimeout(
      () => scheduleDateRef.current?.scrollIntoView({ behavior: "smooth" }),
      0,
    );
  };

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className={styles.contentWidth}>
          <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
            <Link to="/">Главная</Link>
            <span aria-hidden="true">›</span>
            <Link to="/workouts">Тренировки</Link>
            <span aria-hidden="true">›</span>
            <span>{workout.title}</span>
          </nav>

          <div className={styles.badges}>
            <WorkoutTypeBadge type={workout.type} />
            <SkillLevelBadge level={workout.level} />
          </div>
          <header className={styles.workoutHeader}>
            <h1>{workout.title}</h1>
            <p>{presentation.description}</p>
          </header>

          <section className={styles.player} aria-label="Видео тренировки">
            <img
              src={workout.imageSrc ?? "/workout-placeholder.svg"}
              alt={workout.imageAlt ?? ""}
            />
            <button
              className={styles.playButton}
              type="button"
              onClick={() => setPreviewOpen(true)}
              aria-label="Открыть информацию о видео тренировки"
            >
              <Play size={24} fill="currentColor" />
            </button>
            <div className={styles.playerControls}>
              <span className={styles.playerTime}>
                ▶ &nbsp;00:00 / {String(workout.duration).padStart(2, "0")}:00
              </span>
              <span className={styles.playerTrack} aria-hidden="true">
                <span />
              </span>
              <span className={styles.playerVolume} aria-hidden="true">
                ◖))
              </span>
            </div>
          </section>

          <div className={styles.workoutSummary}>
            <div className={styles.trainer}>
              <img src={trainer.image} alt="" />
              <span>
                <strong>{trainer.name}</strong>
                <small>{trainer.description}</small>
              </span>
            </div>
            <div className={styles.summaryFacts}>
              <span>
                <Clock3 size={15} /> {workout.duration} минут
              </span>
              {workout.calories !== undefined && (
                <span>
                  <Flame size={15} /> ≈ {workout.calories} ккал
                </span>
              )}
              <Button variant="basic" onClick={handleOpenSchedule}>
                Добавить в план <CalendarDays size={16} />
              </Button>
            </div>
          </div>
        </div>

        <WorkoutPlanSection presentation={presentation} />

        {scheduleOpen && (
          <section
            className={styles.scheduleSection}
            aria-labelledby="schedule-title"
          >
            <div className={styles.scheduleLayout}>
              <div className={styles.scheduleCopy}>
                <span className={styles.sectionKicker}>Добавление в план</span>
                <h2 id="schedule-title">Время для себя — в календаре</h2>
                <p>
                  Выберите удобный день. Тренировка появится в вашем личном
                  кабинете.
                </p>
                <Badge tone="green">
                  {workout.title} · {workout.duration} минут
                </Badge>
                {scheduleSaved && (
                  <p className={styles.successMessage} role="status">
                    <CheckCircle2 size={16} />
                    Тренировка добавлена в план. Увидимся на занятии!
                  </p>
                )}
                {scheduleError && <p role="alert">{scheduleError}</p>}
                {!user && <p>Войдите, чтобы добавить тренировку в план.</p>}
              </div>
              <form className={styles.scheduleForm} onSubmit={addToPlan}>
                <div className={styles.scheduleFormHeader}>
                  <h3>Добавить тренировку</h3>
                  <button
                    className={styles.closeSchedule}
                    type="button"
                    aria-label="Закрыть форму добавления"
                    onClick={closeSchedule}
                  >
                    <X size={17} />
                  </button>
                </div>
                <p>{workout.title}</p>
                <label className={styles.field}>
                  <span>Дата</span>
                  <input
                    ref={scheduleDateRef}
                    type="date"
                    name="date"
                    min={minScheduleDate}
                    defaultValue={defaultScheduleDate}
                    required
                    onChange={resetScheduleSaved}
                  />
                </label>
                <label className={styles.field}>
                  <span>Время</span>
                  <input
                    type="time"
                    name="time"
                    defaultValue="18:30"
                    required
                    onChange={resetScheduleSaved}
                  />
                </label>
                <Checkbox
                  label="Напомнить за 30 минут до начала"
                  defaultChecked
                  onChange={resetScheduleSaved}
                />
                <div className={styles.scheduleActions}>
                  <Button
                    variant="contoured"
                    type="button"
                    onClick={closeSchedule}
                  >
                    Отмена
                  </Button>
                  <Button variant="basic" type="submit" disabled={isScheduling}>
                    Добавить в план
                  </Button>
                </div>
                {scheduleSaved && (
                  <Link className={styles.profileLink} to="/profile">
                    Перейти в личный кабинет
                  </Link>
                )}
              </form>
            </div>
          </section>
        )}

        <section className={styles.recommendations}>
          <div className={styles.recommendationsInner}>
            <div className={styles.recommendationsHeader}>
              <div>
                <span className={styles.sectionKicker}>Подборка для вас</span>
                <h2>Продолжайте в своём ритме</h2>
                <p>Другие тренировки, которые могут вам понравиться.</p>
              </div>
              <Button variant="contoured" onClick={() => navigate("/workouts")}>
                Все тренировки
              </Button>
            </div>
            <div className={styles.recommendationGrid}>
              {recommendations.map((item) => (
                <WorkoutCard
                  key={item.slug}
                  {...item}
                  onCtaClick={() => navigate(`/workouts/${item.slug}`)}
                />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />

      <Modal
        title="Предпросмотр тренировки"
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
      >
        <div className={styles.previewMessage}>
          <Play size={22} />
          <p>
            Видео для этой тренировки скоро появится. Пока можно ознакомиться с
            планом упражнений и добавить занятие в календарь.
          </p>
          <Button
            variant="basic"
            onClick={() => {
              setPreviewOpen(false);
              handleOpenSchedule();
            }}
          >
            Добавить в план <CalendarDays size={16} />
          </Button>
        </div>
      </Modal>
    </>
  );
};
