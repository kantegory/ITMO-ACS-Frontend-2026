import { Check, ImagePlus, Upload } from "lucide-react";
import { Button, TextInput } from "../../../shared/ui";
import { categoryTabs, type BlogArticle } from "../model/blogArticles";
import { useBlogArticleFormModel } from "../model/useBlogArticleFormModel";
import styles from "./blogPage.module.css";

type BlogArticleFormProps = {
  onArticleCreated: (article: BlogArticle) => void;
};

export const BlogArticleForm = ({ onArticleCreated }: BlogArticleFormProps) => {
  const {
    clearCover,
    clearSubmitted,
    coverError,
    coverInput,
    coverName,
    coverPreview,
    isSubmitting,
    selectCover,
    submissionError,
    submitArticle,
    submitted,
  } = useBlogArticleFormModel({ onArticleCreated });

  return (
    <form
      className={styles.articleForm}
      onSubmit={submitArticle}
      onChange={clearSubmitted}
    >
      <div className={styles.formHeader}>
        <div>
          <h3>Новая статья</h3>
          <p>Поделитесь тем, что помогает именно вам.</p>
        </div>
      </div>

      <TextInput
        label="Заголовок"
        name="title"
        placeholder="Моя первая неделя регулярных тренировок"
        maxLength={100}
        required
      />

      <label className={styles.field}>
        <span>Категория</span>
        <select name="category" defaultValue="motivation" required>
          {categoryTabs
            .filter((item) => item.value !== "all")
            .map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
        </select>
      </label>

      <div className={styles.field}>
        <span>Обложка</span>
        <button
          className={styles.uploadBox}
          type="button"
          onClick={() => coverInput.current?.click()}
          aria-describedby={coverError ? "cover-error" : "cover-hint"}
        >
          {coverPreview ? (
            <img
              className={styles.coverPreview}
              src={coverPreview}
              alt="Предпросмотр обложки"
            />
          ) : (
            <>
              <ImagePlus size={22} />
              <strong>{coverName || "Добавить обложку"}</strong>
              <small>JPG или PNG, до 5 МБ · 16:9</small>
            </>
          )}
          {coverPreview && (
            <span className={styles.uploadedName}>{coverName} · Изменить</span>
          )}
        </button>
        <input
          ref={coverInput}
          className={styles.visuallyHidden}
          id="article-cover"
          type="file"
          accept="image/jpeg,image/png"
          onChange={selectCover}
        />
        <span
          id={coverError ? "cover-error" : "cover-hint"}
          className={coverError ? styles.error : styles.fieldHint}
          role={coverError ? "alert" : undefined}
        >
          {coverError || "Загрузите изображение JPG или PNG до 5 МБ."}
        </span>
      </div>

      <label className={styles.field}>
        <span>Текст статьи</span>
        <textarea
          name="body"
          rows={5}
          placeholder="Расскажите свою историю..."
          minLength={30}
          maxLength={5000}
          required
        />
      </label>

      {submitted && (
        <p className={styles.successMessage} role="status">
          <Check size={16} />
          Статья опубликована
        </p>
      )}
      {submissionError && (
        <p className={styles.error} role="alert">
          {submissionError}
        </p>
      )}

      <div className={styles.formActions}>
        <Button variant="contoured" type="reset" onClick={clearCover}>
          Отмена
        </Button>

        <Button variant="basic" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Публикуем…" : "Опубликовать"} <Upload size={15} />
        </Button>

        {coverPreview && (
          <Button
            variant="alarm"
            type="button"
            aria-label="Удалить обложку"
            onClick={clearCover}
          >
            Удалить обложку
          </Button>
        )}
      </div>
    </form>
  );
};
