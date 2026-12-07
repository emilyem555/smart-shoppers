// Component structure adapted from 10_react "COMPONENTS" slides and DevLab MP2 "React Components" slide
// children prop from 10_react slides
import styles from "./Card.module.css";

// Light purple container used for product cards on Wishlist and Explore
export default function Card(props) {
  const { children, className = "", onClick } = props;

  return (
    <div className={`${styles.card} ${className}`} onClick={onClick}>
      {children}
    </div>
  );
}
