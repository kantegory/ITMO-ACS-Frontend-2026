import { useState } from "react";

const articleTitle = "Как начать тренироваться и не бросить";

export const useFeaturedArticleModel = () => {
  const [saved, setSaved] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  const copyArticleLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("Ссылка скопирована");
    } catch {
      setCopyStatus(
        "Не удалось скопировать ссылку. Скопируйте её из адресной строки.",
      );
    }
  };

  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(articleTitle)}`;

  return {
    copyArticleLink,
    copyStatus,
    saved,
    shareUrl,
    toggleSaved: () => setSaved((current) => !current),
  };
};
