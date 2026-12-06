import styles from "./tabs.module.css";

export type TabItem<Key extends string> = {
  value: Key;
  label: string;
  disabled?: boolean;
};

export type TabsProps<Key extends string> = {
  label: string;
  items: TabItem<Key>[];
  value: Key;
  onChange: (value: Key) => void;
};

export const Tabs = <Key extends string>({
  label,
  items,
  value,
  onChange,
}: TabsProps<Key>) => (
  <div className={styles.tabs} role="group" aria-label={label}>
    {items.map((item) => (
      <button
        key={item.value}
        type="button"
        aria-pressed={value === item.value}
        disabled={item.disabled}
        className={value === item.value ? styles.active : undefined}
        onClick={() => onChange(item.value)}
      >
        {item.label}
      </button>
    ))}
  </div>
);
