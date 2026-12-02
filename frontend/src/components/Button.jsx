// Component structure adapted from DevLab MP2 "React Components" slide (MyButton)
// https://react.dev/learn/responding-to-events (linked from 10_react "EVENTS" slide)
import styles from './Button.module.css';

// "primary" (dark fill, like Keep / Add to Wishlist)
// vs "outline" (white with purple border, like Remove)
export default function Button(props) {
  // destructuring props, adapted from 10_react "RENDERING LISTS" slide
  const { variant, onClick, children } = props;

  // let + if, adapted from react.dev Conditional Rendering: https://react.dev/learn/conditional-rendering
  let className = styles.primary;
  if (variant === 'outline') {
    className = styles.outline;
  }

  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}