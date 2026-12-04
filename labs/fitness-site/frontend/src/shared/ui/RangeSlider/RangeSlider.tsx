import type { ChangeEvent, CSSProperties } from "react";
import styles from "./rangeSlider.module.css";

export type RangeSliderProps = {
  label: string;
  min: number;
  max: number;
  value: number;
  unit?: string;
  hint?: string;
  onChange: (value: number) => void;
};

type RangeStyle = CSSProperties & {
  "--range-progress": string;
};

export const RangeSlider = ({
  label,
  min,
  max,
  value,
  unit = "",
  hint,
  onChange,
}: RangeSliderProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(event.target.value));
  };

  return (
    <label className={styles.slider}>
      <span className={styles.header}>
        <span>{label}</span>
        <strong>
          {value}
          {unit}
        </strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={handleChange}
        style={
          {
            "--range-progress": `${((value - min) / (max - min)) * 100}%`,
          } as RangeStyle
        }
      />
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
};
