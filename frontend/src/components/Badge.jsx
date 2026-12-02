// Component structure adapted from 10_react lecture (COMPONENTS slides) and DevLab MP2 "React Components" slide
// Icon imports from Vite docs "Importing Asset as URL": https://vite.dev/guide/assets

import styles from './Badge.module.css';
import checkIcon from '../assets/check-circle.svg';
import xIcon from '../assets/x-octagon.svg';

// status is "good" (green, check) or "bad" (gray, x)
export default function Badge(props) {
  // destructuring props, adapted from 10_react "RENDERING LISTS" slide
  const { status, label, detail } = props;

  // let + if, adapted from react.dev Conditional Rendering: https://react.dev/learn/conditional-rendering
  let className = styles.good;
  let icon = checkIcon;
  if (status === 'bad') {
    className = styles.bad;
    icon = xIcon;
  }

  return (
    <div className={className}>
      <p className={styles.label}>
        <img className={styles.icon} src={icon} alt="" /> {label}
      </p>
      <p className={styles.detail}>{detail}</p>
    </div>
  );
}