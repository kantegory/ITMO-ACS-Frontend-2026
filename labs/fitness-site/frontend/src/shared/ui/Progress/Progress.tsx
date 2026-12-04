import styles from "./progress.module.css";

export type ProgressProps = {
  value: number;
  label?: string;
};

export const Progress = ({ value, label }: ProgressProps) => (
  <div className={styles.wrapper}>
    <div className={styles.header}>
      {label && <span>{label}</span>}
      <strong>{Math.min(100, Math.max(0, value))}%</strong>
    </div>
    <div
      className={styles.track}
      role="progressbar"
      aria-valuenow={Math.min(100, Math.max(0, value))}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span
        className={styles.value}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  </div>
);
