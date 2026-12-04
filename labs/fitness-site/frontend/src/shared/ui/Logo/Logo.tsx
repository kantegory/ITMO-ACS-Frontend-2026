import { ActivityIcon } from "lucide-react";
import { Link } from "react-router-dom";
import styles from "./logo.module.css";

export const Logo = () => {
  return (
    <div className={styles.container}>
      <ActivityIcon className="icon" />
      <Link to="/" className={styles.logo}>
        FitLife
      </Link>
    </div>
  );
};
