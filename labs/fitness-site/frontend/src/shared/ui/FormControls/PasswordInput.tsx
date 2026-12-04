import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field } from "./Field";
import styles from "./formControls.module.css";

export type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: string;
  hint?: string;
  error?: string;
};

export const PasswordInput = ({
  label,
  hint,
  error,
  className,
  ...props
}: PasswordInputProps) => {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const id = props.id ?? generatedId;

  return (
    <Field label={label} id={id} hint={hint} error={error}>
      <span className={styles.passwordInput}>
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          className={[
            styles.input,
            styles.passwordField,
            error ? styles.inputError : "",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          aria-invalid={error ? true : props["aria-invalid"]}
        />
        <button
          className={styles.passwordToggle}
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </Field>
  );
};
