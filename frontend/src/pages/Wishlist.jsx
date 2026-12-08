// useEffect adapted from 10_routing_and_state "EFFECT HOOK: useEffect" slide
// keydown listener adapted from 05_javascript "EVENT HANDLERS" slide (addEventListener)
// keydown event/event.key from MDN: https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event
// and https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key
// useEffect cleanup from react.dev: https://react.dev/reference/react/useEffect
// aria-pressed/aria-live from MDN: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed
// and https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live
// event.repeat/preventDefault from w3c and mdn: https://w3c.github.io/uievents/#dom-keyboardevent-repeat
// and https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault
// useEffect modeled off of BudgetContext and claude assistance
// fetch with headers/method and response.ok check from MDN: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
// claude assistance for code structure/high level ideas

import { useState, useEffect } from "react";
import PageHeader from "../components/PageHeader";
import FilterChips from "../components/FilterChips";
import SwipeCard from "../components/SwipeCard";
import Button from "../components/Button";
import styles from "./Wishlist.module.css";
import { useBudget } from "../BudgetContext";
import { analyzeAffordability } from "../affordability";
import Card from "../components/Card";
import Badge from "../components/Badge";

// // fake data until the wishlist API is connected, REMOVE LATER
// const SAMPLE_PRODUCTS = [
//   { id: '1', name: 'Denim Jacket', price: 160, category: 'Clothing', image: '', withinBudget: true, budgetLeft: 15, categoryMatch: true, timesBoughtRecently: 2 },
//   { id: '2', name: 'Running Shoes', price: 95, category: 'Shoes', image: '', withinBudget: true, budgetLeft: 80, categoryMatch: true, timesBoughtRecently: 0 },
//   { id: '3', name: 'Desk Lamp', price: 240, category: 'Home', image: '', withinBudget: false, budgetLeft: -65, categoryMatch: false, timesBoughtRecently: 0 },
// ];

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/wishlist`;

const FILTER_OPTIONS = ["All", "Needs a Look", "Within my Budget"];

function WishlistProductCard({ product, onRemove }) {
  // Time on wishlist (adapted from SwipeCard)
  const seconds = parseInt(product.id.substring(0, 8), 16);
  const createdAt = new Date(seconds * 1000);
  const diffMs = new Date() - createdAt;
  const daysOnList = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  let timeDetail = "Added " + daysOnList + " days ago";

  if (daysOnList < 1) {
    timeDetail = "Added today";
  } else if (daysOnList === 1) {
    timeDetail = "Added 1 day ago";
  }
  return (
    <Card className={styles.productCard}>
      <img
        className={styles.productImage}
        src={product.image}
        alt={product.name}
      />

      <div className={styles.productDetails}>
        <h2>{product.name}</h2>
        <p>${product.price.toFixed(2)}</p>
        <div className={styles.productBadges}>
          <Badge
            status={product.categoryMatch ? "good" : "bad"}
            label={
              product.categoryMatch ? "Matches Interests" : "Outside Interests"
            }
            detail={product.category}
          />

          <Badge
            status={product.withinBudget ? "good" : "bad"}
            label={product.withinBudget ? "Within Budget" : "Outside Budget"}
            detail={`$${Math.abs(product.budgetLeft).toFixed(2)} ${
              product.withinBudget ? "left" : "over"
            }`}
          />

          <Badge
            status={daysOnList < 7 ? "bad" : "good"}
            label={daysOnList < 7 ? "Recently Added" : "Considered Purchase"}
            detail={timeDetail}
          />
        </div>

        <button
          className={styles.removeButton}
          onClick={() => onRemove(product.id)}
        >
          Remove
        </button>
      </div>
    </Card>
  );
}

export default function Wishlist() {
  const { accessToken, budget, limits, interests } = useBudget(); //from budgetcontext
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currIndex, setCurrIndex] = useState(0);
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("swipe");
  const [keptTotal, setKeptTotal] = useState(0);

  // get user's wishlist from the backend
  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    let ignore = false;
    setLoading(true);
    setError("");

    async function fetchWishlist() {
      try {
        const res = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message);
        }
        if (!ignore) {
          setProducts(result.data);
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchWishlist();

    return () => {
      ignore = true;
    };
  }, [accessToken]);

  // products matching selected filter
  const filteredProducts = [];
  for (const item of products) {
    // filters use just this item, badges use budget left if kept on top of items already kept
    const filterAffordability = analyzeAffordability(
      item,
      { budget, limits, interests },
      { monthlySpent: 0 },
    );
    const affordability = analyzeAffordability(
      item,
      { budget, limits, interests },
      { monthlySpent: keptTotal },
    );

    // days on wishlist, same the time badge in SwipeCard
    const seconds = parseInt(item._id.substring(0, 8), 16);
    const createdAt = new Date(seconds * 1000);
    const diffMs = new Date() - createdAt;
    const daysOnList = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    const product = {
      id: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      category: item.category,
      withinBudget: affordability.withinBudget,
      budgetLeft: affordability.budgetLeft,
      categoryMatch: affordability.categoryMatch,
      timesBoughtRecently: affordability.timesBoughtRecently,
    };

    if (filter === "All") {
      filteredProducts.push(product);
    } else if (
      filter === "Within my Budget" &&
      filterAffordability.withinBudget
    ) {
      filteredProducts.push(product);
    } else if (filter === "Needs a Look") {
      if (
        !filterAffordability.withinBudget ||
        !product.categoryMatch ||
        product.timesBoughtRecently > 0 ||
        daysOnList < 7
      ) {
        filteredProducts.push(product);
      }
    }
  }

  const currProduct = filteredProducts[currIndex];

  function handleKeep() {
    if (!currProduct) {
      return;
    }
    setKeptTotal(keptTotal + currProduct.price);
    setCurrIndex(currIndex + 1);
  }

  async function handleRemove(productId = currProduct?.id) {
    if (!productId) {
      return;
    }
    try {
      const res = await fetch(`${API_URL}/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message);
      }
      // only remove locally once backend deleted this prod
      const updatedProducts = [];
      for (const product of products) {
        if (product._id !== productId) {
          updatedProducts.push(product);
        }
      }
      setProducts(updatedProducts);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleFilterSelect(option) {
    setFilter(option);
    setCurrIndex(0);
    setKeptTotal(0);
  }

  // left/right arrow keys work the same as the buttons
  useEffect(() => {
    function handleKeyDown(event) {
      if (view !== "swipe") {
        return;
      }
      //one press even if held down
      if (event.repeat) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleKeep();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleRemove();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    //remove old listener before adding new one
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  });

  let swipeClass = styles.selected;
  let allClass = "";
  if (view === "all") {
    swipeClass = "";
    allClass = styles.selected;
  }

  // swipe card, all done message, or View All
  let mainArea;
  if (!accessToken) {
    mainArea = <p>Sign in to see your wishlist</p>;
  } else if (loading) {
    mainArea = <p>Loading...</p>;
  } else if (products.length === 0) {
    mainArea = <p>Your wishlist is empty, add items from Explore!</p>;
  } else if (view === "all") {
    mainArea = (
      <div className={styles.gallery}>
        {filteredProducts.map((product) => (
          <WishlistProductCard
            key={product.id}
            product={product}
            onRemove={handleRemove}
          />
        ))}

        {filteredProducts.length === 0 && <p>No items match this filter.</p>}
      </div>
    );
  } else if (currProduct) {
    mainArea = (
      <>
        <SwipeCard
          key={currProduct.id}
          product={currProduct}
          onKeep={handleKeep}
          onRemove={() => handleRemove()}
        />
        <div className={styles.actions}>
          <Button variant="outline" onClick={() => handleRemove()}>
            ⇠ Remove
          </Button>
          <Button variant="primary" onClick={handleKeep}>
            Keep ⇢
          </Button>
        </div>
        <p>Swipe the card or use the ← → keys</p>
      </>
    );
  } else {
    mainArea = (
      <p aria-live="polite">You've gone through every item in this list!</p>
    );
  }

  return (
    <div className={styles.wishlist}>
      <PageHeader title="My Wishlist">
        <div className={styles.toggle}>
          <button
            className={swipeClass}
            aria-pressed={view === "swipe"}
            onClick={() => setView("swipe")}
          >
            Swipe View
          </button>
          <button
            className={allClass}
            aria-pressed={view === "all"}
            onClick={() => setView("all")}
          >
            View All Items
          </button>
        </div>
      </PageHeader>

      <h2>Filter List</h2>
      <FilterChips
        options={FILTER_OPTIONS}
        selected={filter}
        onSelect={handleFilterSelect}
      />

      <div className={styles.main}>{mainArea}</div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
