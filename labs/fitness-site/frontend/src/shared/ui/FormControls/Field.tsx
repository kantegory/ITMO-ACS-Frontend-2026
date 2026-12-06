import type { ReactNode } from "react";
import styles from "./formControls.module.css";

export type FieldProps = {
  label: string;
  id?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export const Field = ({ label, id, hint, error, children }: FieldProps) => (
  <div className={styles.field}>
    <label className={styles.label} htmlFor={id}>
      {label}
    </label>
    {children}
    {error ? (
      <span className={styles.error}>{error}</span>
    ) : hint ? (
      <span className={styles.hint}>{hint}</span>
    ) : null}
  </div>
);
