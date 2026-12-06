import React from "react";
import styles from "./badge.module.css";

export type BadgeTone =
  "green" | "blue" | "orange" | "neutral" | "error" | "success";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  icon?: React.ReactNode;
  dot?: boolean;
  children: React.ReactNode;
}

const DOT_COLOR: Record<BadgeTone, string> = {
  green: "var(--color-success)",
  blue: "var(--color-secondary)",
  orange: "var(--color-accent)",
  neutral: "var(--color-neutral-500)",
  error: "var(--color-error)",
  success: "var(--color-success)",
};

export const Badge: React.FC<BadgeProps> = ({
  tone = "green",
  size = "sm",
  icon,
  dot = false,
  className = "",
  children,
  ...rest
}) => {
  const classes = [styles.badge, styles[tone], styles[size], className]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} {...rest}>
      {dot && (
        <span
          className={styles.dot}
          style={{ background: DOT_COLOR[tone] }}
          aria-hidden="true"
        />
      )}
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
    </span>
  );
};
