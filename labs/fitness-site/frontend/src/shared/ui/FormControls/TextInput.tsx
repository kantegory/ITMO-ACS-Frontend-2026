import { useId, type InputHTMLAttributes } from "react";
import { Field } from "./Field";
import styles from "./formControls.module.css";

export type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export const TextInput = ({
  label,
  hint,
  error,
  className,
  ...props
}: TextInputProps) => (
  <TextInputField
    label={label}
    hint={hint}
    error={error}
    className={className}
    {...props}
  />
);

const TextInputField = ({
  label,
  hint,
  error,
  className,
  ...props
}: TextInputProps) => {
  const generatedId = useId();
  const id = props.id ?? generatedId;

  return (
    <Field label={label} id={id} hint={hint} error={error}>
      <input
        {...props}
        id={id}
        className={[styles.input, error ? styles.inputError : "", className]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={error ? true : props["aria-invalid"]}
      />
    </Field>
  );
};
