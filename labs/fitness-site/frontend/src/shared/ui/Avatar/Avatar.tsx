import styles from "./avatar.module.css";

export type AvatarProps = {
  name: string;
  imageSrc?: string;
};

export const Avatar = ({ name, imageSrc }: AvatarProps) => (
  <span className={styles.avatar} title={name} role="img" aria-label={name}>
    {imageSrc ? <img src={imageSrc} alt="" /> : name.slice(0, 1).toUpperCase()}
  </span>
);
