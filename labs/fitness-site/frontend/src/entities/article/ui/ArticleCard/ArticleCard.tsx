import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import styles from "./articleCard.module.css";

type ArticleCardProps = {
  id?: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: number;
  imageSrc?: string;
  linkTo?: string;
};

export const ArticleCard = ({
  id,
  category,
  title,
  excerpt,
  date,
  readTime,
  imageSrc,
  linkTo = "",
}: ArticleCardProps) => (
  <article id={id} className={styles.card}>
    {imageSrc && (
      <img className={styles.image} src={imageSrc} alt="" loading="lazy" />
    )}
    <div className={styles.body}>
      <span className={styles.category}>
        {category} · {readTime} мин чтения
      </span>
      <h3>{title}</h3>
      <p>{excerpt}</p>
      <div className={styles.footer}>
        <span>{date}</span>
      </div>
      <Link to={linkTo} className={styles.action}>
        Читать статью <ArrowUpRight size={16} />
      </Link>
    </div>
  </article>
);
