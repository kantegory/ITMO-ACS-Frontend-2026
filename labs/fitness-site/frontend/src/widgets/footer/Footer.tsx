import { Logo } from "../../shared/ui/Logo";
import { Link } from "react-router-dom";
import styles from "./footer.module.css";

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.brand}>
      <Logo />
      <p>
        Движение, которое меняет жизнь. Тренируйтесь в своём ритме вместе с
        FitLife.
      </p>
    </div>
    <div>
      <strong>Платформа</strong>
      <Link to="/workouts">Тренировки</Link>
      <Link to="/blog">Блог</Link>
      <Link to="/profile">Личный кабинет</Link>
    </div>
    <div>
      <strong>Всегда на связи</strong>
      <a href="mailto:hello@fitlife.ru">hello@fitlife.ru</a>
      <span>Ежедневно, 9:00 - 21:00</span>
    </div>
    <div className={styles.bottom}>
      <span>© 2026 FitLife. Каждый шаг важен.</span>
      <span>Конфиденциальность · Условия использования</span>
    </div>
  </footer>
);
