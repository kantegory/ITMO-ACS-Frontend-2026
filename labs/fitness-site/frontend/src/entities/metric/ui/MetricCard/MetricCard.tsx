import { ArrowUpRight } from "lucide-react";
import styles from "./metricCard.module.css";

type MetricCardProps = {
  label: string;
  value: string;
  unit?: string;
  change: string;
};

export const MetricCard = ({ label, value, unit, change }: MetricCardProps) => (
  <article className={styles.card}>
    <span>{label}</span>
    <div className={styles.valueRow}>
      <strong>{value}</strong>
      {unit && <span className={styles.unit}>{unit}</span>}
    </div>
    <small>
      <ArrowUpRight size={14} /> {change}
    </small>
  </article>
);
