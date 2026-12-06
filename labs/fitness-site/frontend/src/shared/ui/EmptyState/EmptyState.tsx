import type { ReactNode } from "react";
import { SearchX } from "lucide-react";
import styles from "./emptyState.module.css";

export type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <div className={styles.emptyState} role="status">
    <span className={styles.icon}>
      <SearchX size={22} aria-hidden="true" />
    </span>
    <h3>{title}</h3>
    <p>{description}</p>
    {action}
  </div>
);
