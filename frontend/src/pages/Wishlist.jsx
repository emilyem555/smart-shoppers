// useEffect adapted from 10_routing_and_state "EFFECT HOOK: useEffect" slide
// keydown listener adapted from 05_javascript "EVENT HANDLERS" slide (addEventListener)
// keydown event/event.key from MDN: https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event
// and https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key
// useEffect cleanup from react.dev: https://react.dev/reference/react/useEffect
// aria-pressed/aria-live from MDN: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed
// and https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live
// event.repeat/preventDefault from w3c and mdn: https://w3c.github.io/uievents/#dom-keyboardevent-repeat 
// and https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault
// claude assistance for code structure/high level ideas

import { useState, useEffect } from 'react';
import PageHeader from '../components/PageHeader';
import FilterChips from '../components/FilterChips';
import SwipeCard from '../components/SwipeCard';
import Button from '../components/Button';
import styles from './Wishlist.module.css';

// fake data until the wishlist API is connected, REMOVE LATER
const SAMPLE_PRODUCTS = [
  { id: '1', name: 'Denim Jacket', price: 160, category: 'Clothing', image: '', withinBudget: true, budgetLeft: 15, categoryMatch: true, timesBoughtRecently: 2 },
  { id: '2', name: 'Running Shoes', price: 95, category: 'Shoes', image: '', withinBudget: true, budgetLeft: 80, categoryMatch: true, timesBoughtRecently: 0 },
  { id: '3', name: 'Desk Lamp', price: 240, category: 'Home', image: '', withinBudget: false, budgetLeft: -65, categoryMatch: false, timesBoughtRecently: 0 },
];

const FILTER_OPTIONS = ['All', 'Needs a Look', 'Within my Budget'];

export default function Wishlist() {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [currIndex, setCurrIndex] = useState(0);
  const [filter, setFilter] = useState('All');
  const [view, setView] = useState('swipe');

  // products matching selected filter
  const filteredProducts = [];
  for (const product of products) {
    if (filter === 'All') {
      filteredProducts.push(product);
    } else if (filter === 'Within my Budget' && product.withinBudget) {
      filteredProducts.push(product);
    } else if (filter === 'Needs a Look') {
      if (!product.withinBudget || !product.categoryMatch || product.timesBoughtRecently > 0) {
        filteredProducts.push(product);
      }
    }
  }

  const currProduct = filteredProducts[currIndex];

  function handleKeep() {
    if (!currProduct) {
      return;
    }
    // TODO: save keep decision to the backend
    setCurrIndex(currIndex + 1);
  }

  function handleRemove() {
    if (!currProduct) {
      return;
    }
    // TODO: DELETE /api/wishlist/:id
    const updatedProducts = [];
    for (const product of products) {
      if (product.id !== currProduct.id) {
        updatedProducts.push(product);
      }
    }
    setProducts(updatedProducts);
  }

  function handleFilterSelect(option) {
    setFilter(option);
    setCurrIndex(0);
  }

  // left/right arrow keys work the same as the buttons
  useEffect(() => {
    function handleKeyDown(event) {
      if (view !== 'swipe') {
        return;
      }
      //one press even if held down
      if (event.repeat) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleKeep();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleRemove();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    //remove old listener before adding new one 
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  });

  let swipeClass = styles.selected;
  let allClass = '';
  if (view === 'all') {
    swipeClass = '';
    allClass = styles.selected;
  }

  // swipe card, all done message, or View All 
  let mainArea;
  if (view === 'all') {
    mainArea = <p>View All Items coming soon</p>;
  } else if (currProduct) {
    mainArea = (
      <>
        <SwipeCard key={currProduct.id} product={currProduct} onKeep={handleKeep} onRemove={handleRemove} />
        <div className={styles.actions}>
          <Button variant="outline" onClick={handleRemove}>⇠ Remove</Button>
          <Button variant="primary" onClick={handleKeep}>Keep ⇢</Button>
        </div>
        <p>Swipe the card or use the ← → keys</p>
      </>
    );
  } else {
    mainArea = <p aria-live="polite">You've gone through every item in this list!</p>;
  }

  return (
    <div className={styles.wishlist}>
      <PageHeader title="My Wishlist">
        <div className={styles.toggle}>
          <button className={swipeClass} aria-pressed={view === 'swipe'} onClick={() => setView('swipe')}>Swipe View</button>
          <button className={allClass} aria-pressed={view === 'all'} onClick={() => setView('all')}>View All Items</button>
        </div>
      </PageHeader>

      <h2>Filter List</h2>
      <FilterChips options={FILTER_OPTIONS} selected={filter} onSelect={handleFilterSelect} />

      <div className={styles.main}>{mainArea}</div>
    </div>
  );
}