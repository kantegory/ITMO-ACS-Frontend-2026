import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./pagination.module.css";

export type PaginationProps = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  label?: string;
};

export const Pagination = ({
  page,
  pageCount,
  onChange,
  label = "Страницы",
}: PaginationProps) => {
  if (pageCount <= 1) return null;

  const pages: Array<number | "ellipsis-start" | "ellipsis-end"> =
    pageCount <= 5
      ? Array.from({ length: pageCount }, (_, index) => index + 1)
      : page <= 3
        ? [1, 2, 3, "ellipsis-end", pageCount]
        : page >= pageCount - 2
          ? [1, "ellipsis-start", pageCount - 2, pageCount - 1, pageCount]
          : [
              1,
              "ellipsis-start",
              page - 1,
              page,
              page + 1,
              "ellipsis-end",
              pageCount,
            ];

  return (
    <nav className={styles.pagination} aria-label={label}>
      <button
        type="button"
        aria-label="Предыдущая страница"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      {pages.map((pageNumber) =>
        typeof pageNumber === "string" ? (
          <span className={styles.ellipsis} key={pageNumber} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={pageNumber}
            type="button"
            aria-label={`Страница ${pageNumber}`}
            aria-current={pageNumber === page ? "page" : undefined}
            className={pageNumber === page ? styles.active : undefined}
            onClick={() => onChange(pageNumber)}
          >
            {pageNumber}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="Следующая страница"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
};
