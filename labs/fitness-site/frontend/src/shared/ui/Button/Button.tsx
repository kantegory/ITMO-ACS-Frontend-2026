import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { ButtonType } from "./types";
import styles from "./button.module.css";
import clsx from "clsx";

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "className" | "type"
> {
  variant: ButtonType;
  text?: string;
  children?: ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
}

export const Button = ({
  variant,
  text,
  disabled = false,
  children,
  className,
  type = "button",
  ...props
}: ButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      className={clsx(styles.button, styles[variant], className)}
      disabled={disabled}
    >
      {children ?? text}
    </button>
  );
};
