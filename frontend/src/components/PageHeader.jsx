// Component structure adapted from 10_react lecture (COMPONENTS slides) and DevLab MP2 "React Components" slide
// let + if adapted from react.dev Conditional Rendering: https://react.dev/learn/conditional-rendering
import styles from './PageHeader.module.css';

// title (and optional subtitle) on the left,
// whatever is put between <PageHeader> and </PageHeader> shows on the right
export default function PageHeader(props) {
  const { title, subtitle, children } = props;

  let subtitleText = null;
  if (subtitle) {
    subtitleText = <p className={styles.subtitle}>{subtitle}</p>;
  }

  return (
    <div className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {subtitleText}
      </div>
      <div>{children}</div>
    </div>
  );
}