// Component structure adapted from 10_react "COMPONENTS" slides and DevLab MP2 "React Components" slide
// useState adapted from DevLab MP2 "React States" slide
// dragging from MDN: https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
// setTimeout from MDN: https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout
// let + if adapted from react.dev Conditional Rendering: https://react.dev/learn/conditional-rendering
// Math.abs from MDN: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/abs
// CSS Modules import from Vite docs: https://vite.dev/guide/features#css-modules
// claude assistance for code structure/high level ideas

import { useState } from 'react';
import Card from './Card';
import Badge from './Badge';
import styles from './SwipeCard.module.css';

// how far card has to be dragged before it counts as a swipe
const SWIPE_THRESHOLD = 120;

const FLY_OFF_TIME = 300;

// product is wishlist item to show
export default function SwipeCard(props) {
  const { product, onKeep, onRemove } = props;

  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  function handlePointerDown(event) {
    if (isLeaving) {
      return;
    }
    setStartX(event.clientX);
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!isDragging) {
      return;
    }
    setOffsetX(event.clientX - startX);
  }

  function handlePointerUp() {
    setIsDragging(false);

    if (offsetX > SWIPE_THRESHOLD) {
      setIsLeaving(true);
      setOffsetX(window.innerWidth);
      setTimeout(() => onKeep(product), FLY_OFF_TIME);
    } else if (offsetX < -SWIPE_THRESHOLD) {
      setIsLeaving(true);
      setOffsetX(-window.innerWidth);
      setTimeout(() => onRemove(product), FLY_OFF_TIME);
    } else {
      setOffsetX(0);
    }
  }

  function handlePointerCancel() {
    setIsDragging(false);
    setOffsetX(0);
  }

  // budget badge
  let budgetStatus = 'good';
  let budgetLabel = 'Within Budget';
  let budgetDetail = '$' + product.budgetLeft + ' left';
  if (!product.withinBudget) {
    budgetStatus = 'bad';
    budgetLabel = 'Outside Budget';
    budgetDetail = '$' + Math.abs(product.budgetLeft) + ' over';
  }

  // categiry badge
  let categoryStatus = 'good';
  if (!product.categoryMatch) {
    categoryStatus = 'bad';
  }

  // recently bought badge (hidden for now until purchases tracked)
  let recentBadge = null;
  if (product.timesBoughtRecently !== null) {
    let recentStatus = 'good';
    let recentLabel = 'Not bought recently';
    let recentDetail = 'None in the last 30 days';
    if (product.timesBoughtRecently > 0) {
      recentStatus = 'bad';
      recentLabel = 'Bought recently';
      recentDetail = product.timesBoughtRecently + 'x in the last 30 days';
    }
    recentBadge = <Badge status={recentStatus} label={recentLabel} detail={recentDetail} />;
  }

  let imageArea = <div className={styles.image} />;
  if (product.image) {
    imageArea = <img className={styles.image} src={product.image} alt={product.name} draggable="false" />;
  }

  // follow pointer exactly while dragging, animate when released
  let cardClass = styles.swipeCard;
  if (!isDragging) {
    cardClass = styles.swipeCard + ' ' + styles.released;
  }

  return (
    <div
      className={cardClass}
      style={{ '--offset-num': offsetX }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <Card>
        <div className={styles.content}>
          {imageArea}

          <div className={styles.info}>
            <h3 className={styles.name}>{product.name}</h3>
            <p className={styles.price}>${product.price}</p>
          </div>

          <div className={styles.badgeRow}>
            <Badge status={budgetStatus} label={budgetLabel} detail={budgetDetail} />
            <Badge status={categoryStatus} label="Category" detail={product.category} />
            {recentBadge}
          </div>
        </div>
      </Card>
    </div>
  );
}