export type LegalDocument = "terms" | "privacy";

export const legalTitles: Record<LegalDocument, string> = {
  terms: "Условия использования",
  privacy: "Политика конфиденциальности",
};

export const legalContent: Record<LegalDocument, string> = {
  terms:
    "Профиль FitLife помогает сохранять тренировки и следить за личным прогрессом. Используйте сервис в комфортном для вас темпе и выбирайте подходящую нагрузку.",
  privacy:
    "Данные профиля нужны для персонализации тренировок. Не указывайте медицинские сведения и другую чувствительную информацию в необязательных полях.",
};
