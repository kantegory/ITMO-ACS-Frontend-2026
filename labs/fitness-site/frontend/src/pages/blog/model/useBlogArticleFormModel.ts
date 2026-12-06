import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import type { BlogPostRecord } from "../../../entities/article/model/blogPost";
import { useAuth } from "../../../entities/user";
import {
  backendCategoryByArticleCategory,
  mapBlogPost,
  type ArticleCategory,
  type BlogArticle,
} from "./blogArticles";

type UseBlogArticleFormModelOptions = {
  onArticleCreated: (article: BlogArticle) => void;
};

const isArticleCategory = (value: string): value is ArticleCategory =>
  Object.hasOwn(backendCategoryByArticleCategory, value);

const optimizeCoverImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(
        1,
        1280 / image.naturalWidth,
        720 / image.naturalHeight,
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Could not process article cover"));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Could not encode article cover"));
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") resolve(reader.result);
            else reject(new Error("Could not read optimized article cover"));
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        },
        "image/webp",
        0.82,
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not load article cover"));
    };
    image.src = objectUrl;
  });

export const useBlogArticleFormModel = ({
  onArticleCreated,
}: UseBlogArticleFormModelOptions) => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [coverName, setCoverName] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const [coverError, setCoverError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const coverInput = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    },
    [coverPreview],
  );

  const selectCover = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setCoverError("");
    setSubmitted(false);
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setCoverName("");
      setCoverPreview("");
      setCoverError("Выберите изображение в формате JPG или PNG.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setCoverName("");
      setCoverPreview("");
      setCoverError("Размер файла не должен превышать 5 МБ.");
      event.target.value = "";
      return;
    }

    setCoverName(file.name);
    setCoverPreview(URL.createObjectURL(file));
  };

  const clearCover = () => {
    setCoverName("");
    setCoverPreview("");
    setCoverError("");
    if (coverInput.current) coverInput.current.value = "";
  };

  const submitArticle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(false);
    setSubmissionError("");

    if (!coverName) {
      setCoverError("Добавьте обложку в формате JPG или PNG.");
      coverInput.current?.focus();
      return;
    }

    if (!isAuthenticated || !user) {
      navigate("/login");
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const categoryValue = String(formData.get("category") ?? "");
    if (!isArticleCategory(categoryValue)) {
      setSubmissionError("Выберите категорию статьи.");
      return;
    }
    const imageFile = coverInput.current?.files?.[0];
    if (!imageFile) {
      setCoverError("Добавьте обложку в формате JPG или PNG.");
      return;
    }

    setIsSubmitting(true);
    try {
      const featuredImage = await optimizeCoverImage(imageFile);

      const { data } = await axios.post<BlogPostRecord>("/api/blog/posts", {
        authorId: user.id,
        title: formData.get("title"),
        content: formData.get("body"),
        category: backendCategoryByArticleCategory[categoryValue],
        featuredImage,
      });
      onArticleCreated(mapBlogPost(data));
      setSubmitted(true);
      form.reset();
      clearCover();
    } catch (error) {
      console.error("Article submission failed:", error);
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      setSubmissionError(
        status === 413
          ? "Запрос слишком большой. Выберите обложку до 5 МБ и попробуйте ещё раз."
          : status === 404
            ? "Не удалось определить автора. Войдите снова и попробуйте ещё раз."
            : "Не удалось отправить статью. Проверьте соединение и попробуйте ещё раз.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    clearCover,
    clearSubmitted: () => setSubmitted(false),
    coverError,
    coverInput,
    coverName,
    coverPreview,
    isSubmitting,
    selectCover,
    submissionError,
    submitArticle,
    submitted,
  };
};
