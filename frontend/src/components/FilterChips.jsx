// List + Item structure adapted from 10_react "RENDERING LISTS" slide
// onClick with an argument adapted from 10_react "EVENTS" slide (Passing Arguments)
// let + if adapted from react.dev Conditional Rendering: https://react.dev/learn/conditional-rendering
import styles from './FilterChips.module.css';

// options: list of labels for chips, selected: the selected chip,
// onSelect is called with the clicked label 
export default function FilterChips(props) {
  const { options, selected, onSelect } = props;

  return (
    <div className={styles.chips}>
      {options.map((option) =>
        <Chip
          key={option}
          label={option}
          isSelected={option === selected}
          onSelect={onSelect}
        />
      )}
    </div>
  );
}

function Chip(props) {
  const { label, isSelected, onSelect } = props;

  let className = styles.chip;
  if (isSelected) {
    className = styles.selected;
  }

  return (
    <button className={className} onClick={() => onSelect(label)}>
      {label}
    </button>
  );
}