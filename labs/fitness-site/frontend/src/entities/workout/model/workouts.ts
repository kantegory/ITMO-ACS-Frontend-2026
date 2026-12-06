import type {
  SkillLevel,
  WorkoutType,
} from "../../../shared/ui/TrainingBadges";
import strengthImage from "../../../assets/images/strength.webp";
import yogaImage from "../../../assets/images/yoga.webp";
import runnerImage from "../../../assets/images/runner.webp";
import stretchImage from "../../../assets/images/stretch.webp";
import athleteImage from "../../../assets/images/Athlete.webp";
import coverImage from "../../../assets/images/Cover.webp";

export type WorkoutItem = {
  slug: string;
  title: string;
  type: WorkoutType;
  level: SkillLevel;
  duration: number;
  calories?: number;
  imageSrc?: string;
  imageAlt?: string;
  popularity?: number;
  description?: string;
  exercises?: WorkoutExercise[];
};

export type WorkoutExercise = {
  title: string;
  targetMuscleGroup?: string | null;
  equipment?: string | null;
  sets?: number | null;
  reps?: number | null;
};

export type WorkoutApiRecord = {
  id: string;
  title: string;
  type: WorkoutType;
  difficultyLevel: Exclude<SkillLevel, "any">;
  description: string | null;
  durationMin: number;
  exercises: Array<
    WorkoutExercise & {
      id: string;
    }
  >;
};

const workoutArtwork: Record<WorkoutType, { src: string; alt: string }> = {
  strength: { src: strengthImage, alt: "Силовая тренировка" },
  yoga: { src: yogaImage, alt: "Занятие йогой" },
  cardio: { src: runnerImage, alt: "Кардио тренировка" },
  stretching: { src: stretchImage, alt: "Растяжка" },
  hiit: { src: athleteImage, alt: "Интервальная тренировка" },
  pilates: { src: coverImage, alt: "Занятие пилатесом" },
};

export const mapApiWorkout = (workout: WorkoutApiRecord): WorkoutItem => ({
  slug: workout.id,
  title: workout.title,
  type: workout.type,
  level: workout.difficultyLevel,
  duration: workout.durationMin,
  imageSrc: workoutArtwork[workout.type].src,
  imageAlt: workoutArtwork[workout.type].alt,
  description: workout.description ?? undefined,
  exercises: workout.exercises,
});

export const workoutItems: WorkoutItem[] = [
  {
    slug: "strong-body",
    title: "Сильное тело за 30 минут",
    type: "strength",
    level: "intermediate",
    duration: 30,
    calories: 240,
    imageSrc: strengthImage,
    imageAlt: "Силовая тренировка",
    popularity: 98,
  },
  {
    slug: "morning-yoga",
    title: "Утро начинается с йоги",
    type: "yoga",
    level: "beginner",
    duration: 20,
    calories: 90,
    imageSrc: yogaImage,
    imageAlt: "Занятие йогой",
    popularity: 95,
  },
  {
    slug: "energy-cardio",
    title: "Кардио: заряд энергии",
    type: "cardio",
    level: "beginner",
    duration: 25,
    calories: 210,
    imageSrc: runnerImage,
    imageAlt: "Кардио тренировка",
    popularity: 92,
  },
  {
    slug: "mobility",
    title: "Мобильность и лёгкость",
    type: "stretching",
    level: "any",
    duration: 15,
    calories: 65,
    imageSrc: stretchImage,
    imageAlt: "Растяжка",
    popularity: 84,
  },
];

export const workoutSearchItems: WorkoutItem[] = [
  ...workoutItems,
  {
    slug: "interval-charge",
    title: "Интервальный заряд",
    type: "hiit",
    level: "intermediate",
    duration: 20,
    calories: 180,
    imageSrc: athleteImage,
    imageAlt: "Интервальная тренировка",
    popularity: 89,
  },
  {
    slug: "core-pilates",
    title: "Пилатес для сильного корпуса",
    type: "pilates",
    level: "beginner",
    duration: 35,
    calories: 140,
    imageSrc: coverImage,
    imageAlt: "Занятие пилатесом",
    popularity: 81,
  },
  {
    slug: "strength-basics",
    title: "Силовая основа",
    type: "strength",
    level: "advanced",
    duration: 45,
    calories: 350,
    imageSrc: strengthImage,
    imageAlt: "Силовая тренировка с гантелями",
    popularity: 86,
  },
  {
    slug: "easy-running",
    title: "Бег в комфортном темпе",
    type: "cardio",
    level: "intermediate",
    duration: 40,
    calories: 320,
    imageSrc: runnerImage,
    imageAlt: "Беговая тренировка",
    popularity: 79,
  },
  {
    slug: "flexibility-yoga",
    title: "Йога: гибкость и баланс",
    type: "yoga",
    level: "intermediate",
    duration: 35,
    calories: 150,
    imageSrc: yogaImage,
    imageAlt: "Практика йоги",
    popularity: 83,
  },
];
