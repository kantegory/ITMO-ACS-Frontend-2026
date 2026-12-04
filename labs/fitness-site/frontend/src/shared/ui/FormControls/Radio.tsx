import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import styles from "./formControls.module.css";

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  description?: ReactNode;
};

export const Radio = ({
  label,
  description,
  className,
  ...props
}: RadioProps) => {
  const generatedId = useId();
  const id = props.id ?? generatedId;

  return (
    <div className={[styles.choice, className].filter(Boolean).join(" ")}>
      <input {...props} id={id} type="radio" />
      <span className={styles.choiceContent}>
        <label className={styles.choiceLabel} htmlFor={id}>
          {label}
        </label>
        {description && <small>{description}</small>}
      </span>
    </div>
  );
};
