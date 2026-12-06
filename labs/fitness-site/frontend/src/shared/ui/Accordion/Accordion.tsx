import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./accordion.module.css";

export type AccordionProps = {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
};

export const Accordion = ({
  title,
  children,
  defaultOpen = false,
}: AccordionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <section className={styles.item}>
      <h3 className={styles.heading}>
        <button
          className={styles.trigger}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((current) => !current)}
        >
          {title}
          <ChevronDown
            className={open ? styles.iconOpen : styles.icon}
            size={18}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div className={styles.panel} id={id} hidden={!open}>
        {children}
      </div>
    </section>
  );
};
