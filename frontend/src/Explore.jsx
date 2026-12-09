/*
Sources and References Used:
- DummyJSON Products API (product data):
  https://dummyjson.com/docs/products
- React useState (state management):
  https://react.dev/reference/react/useState
- React useEffect (fetching product and wishlist data):
  https://react.dev/reference/react/useEffect
- MongoDB ObjectId (time on wishlist calculation):
  https://www.mongodb.com/docs/manual/reference/method/ObjectId/
- Vite Environment Variables (deployment configuration):
  https://vite.dev/guide/env-and-mode
- SwipeCard.jsx (adapted time on wishlist badge logic from teammate's implementation)
- ChatGPT (implementation guidance, debugging, and deployment assistance):
  https://chatgpt.com/share/6b18c9e7-d990-83ea-a459-f2741b446801
*/

import { useState, useEffect } from "react";
import "./Explore.css";
import { useBudget } from "./BudgetContext";
import { analyzeAffordability } from "./affordability";
import FilterChips from "./components/FilterChips";
import Badge from "./components/Badge";
import Card from "./components/Card";
import checkCircle from "./assets/check-circle.svg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Match API categories to backend Categories
const categoryMap = {
  "mens-shirts": "Clothing",
  "womens-dresses": "Clothing",
  "womens-tops": "Clothing",
  smartphones: "Electronics",
  laptops: "Electronics",
  tablets: "Electronics",
  "mobile-accessories": "Electronics",
  furniture: "Home",
  "home-decoration": "Home",
  "kitchen-accessories": "Home",
  groceries: "Food & Drink",
  "sports-accessories": "Sports",
  beauty: "Beauty",
  fragrances: "Beauty",
  "skin-care": "Beauty",
  "mens-shoes": "Shoes",
  "womens-shoes": "Shoes",
  "mens-watches": "Accessories",
  "womens-watches": "Accessories",
  "womens-bags": "Accessories",
  "womens-jewellery": "Accessories",
  sunglasses: "Accessories",
};

function ProductCard({
  product,
  onClick,
  onAddToWishlist,
  isAdded,
  affordability,
}) {
  return (
    <Card className="explore-product-card" onClick={onClick}>
      <img
        className="explore-product-image"
        src={product.thumbnail}
        alt={product.title}
      />

      <div className="explore-product-details">
        <h2>{product.title}</h2>
        <p>Cost: {product.price}</p>

        <div className="explore-product-actions">
          <button
            disabled={isAdded}
            onClick={(e) => {
              e.stopPropagation();
              onAddToWishlist(product);
            }}
          >
            {isAdded ? (
              <>
                <img src={checkCircle} alt="" />
                Added to Wishlist
              </>
            ) : (
              "Add to Wishlist"
            )}
          </button>
          <Badge
            status={affordability.withinBudget ? "good" : "bad"}
            label={
              affordability.withinBudget ? "Within Budget" : "Outside Budget"
            }
          />
        </div>
      </div>
    </Card>
  );
}

function ProductModal({ product, onClose, affordability, savedItem }) {
  // Time on wishlist badge (adapted from SwipeCard)
  let timeBadge = null;

  if (savedItem) {
    const seconds = parseInt(savedItem._id.substring(0, 8), 16);
    const createdAt = new Date(seconds * 1000);
    const diffMs = new Date() - createdAt;
    const daysOnList = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    let timeDetail = "Added " + daysOnList + " days ago";

    if (daysOnList < 1) {
      timeDetail = "Added today";
    } else if (daysOnList === 1) {
      timeDetail = "Added 1 day ago";
    }

    let timeStatus = "good";
    let timeLabel = "Considered Purchase";

    if (daysOnList < 7) {
      timeStatus = "bad";
      timeLabel = "Recently Added";
    }

    timeBadge = (
      <Badge status={timeStatus} label={timeLabel} detail={timeDetail} />
    );
  }
  return (
    <div className="explore-modal-overlay">
      <div className="explore-modal">
        <button onClick={onClose}>×</button>

        <img src={product.thumbnail} alt={product.title} />

        <div className="explore-modal-header">
          <h2>{product.title}</h2>
          <p>${product.price}</p>
        </div>

        <p>{product.description}</p>

        <div className="explore-modal-stats">
          <Badge
            status={affordability.withinBudget ? "good" : "bad"}
            label={
              affordability.withinBudget ? "Within Budget" : "Outside Budget"
            }
            detail={`$${Math.abs(affordability.budgetLeft).toFixed(2)} ${
              affordability.withinBudget ? "left" : "over"
            }`}
          />
          <Badge
            status={affordability.categoryMatch ? "good" : "bad"}
            label={
              affordability.categoryMatch
                ? "Matches Interests"
                : "Outside Interests"
            }
            detail={categoryMap[product.category] || product.category}
          />
          {timeBadge}
        </div>
      </div>
    </div>
  );
}

function Explore() {
  // Get User Data
  const { budget, limits, interests, username, accessToken } = useBudget();

  // Product info
  const [products, setProducts] = useState([]);

  // Search product
  const [search, setSearch] = useState("");

  // Open detailed view of product
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Filter search results
  const [activeFilter, setActiveFilter] = useState(null);

  // Fetch data from API
  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((response) => response.json())
      .then((data) => {
        // Get product data from API
        setProducts(data.products);
      })
      .catch((error) => console.error(error));
  }, []);

  // Wishlist
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (!accessToken) return;

    fetch(`${API_URL}/api/wishlist`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch wishlist");
        }
        return res.json();
      })
      .then((result) => setWishlist(result.data))
      .catch((error) => console.error(error));
  }, [accessToken]);

  // Calculate planned spending
  const wishlistTotal = wishlist.reduce((total, item) => total + item.price, 0);

  // Calculate remaining budget
  const remainingBudget = budget - wishlistTotal;

  // Calculate budget percent
  const budgetPercentage = budget > 0 ? (wishlistTotal / budget) * 100 : 0;

  // Check Within Budget
  function getAffordability(product) {
    const savedItem = wishlist.find((item) => item.productId === product.id);

    return analyzeAffordability(
      {
        ...product,
        category: categoryMap[product.category] || product.category,
      },
      { budget, limits, interests },
      {
        monthlySpent: wishlistTotal - (savedItem ? savedItem.price : 0),
      },
    );
  }

  // Filter products
  let filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase()),
  );

  // Filter products: Price
  if (activeFilter == "By Price") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }

  // Filter products: My Purchase Interests
  if (
    activeFilter === "My Purchase Interests" ||
    (activeFilter === null && search.trim() === "")
  ) {
    filteredProducts = filteredProducts.filter((product) =>
      interests.includes(categoryMap[product.category]),
    );
  }

  // Filter products: Within Dudget Only
  if (activeFilter === "Within Budget") {
    filteredProducts = filteredProducts.filter(
      (product) => getAffordability(product).withinBudget,
    );
  }

  // Toast notification
  const [notification, setNotification] = useState("");

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  // Add to Wishlist
  async function handleAddToWishlist(product) {
    try {
      const res = await fetch(`${API_URL}/api/wishlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          productId: product.id,
          name: product.title,
          price: product.price,
          image: product.thumbnail,
          category: categoryMap[product.category] || product.category,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message);
      }

      setWishlist((prev) => [...prev, result.data]);

      setNotification("Item added to wishlist!");
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="page-container explore">
      {notification && (
        <div className="explore-notification" role="status">
          {notification}
        </div>
      )}
      <div className="explore-header">
        <div className="explore-header-left">
          <h1>Hi {username}!</h1>
          <p>We found products you may like based on your preferences</p>
        </div>
        <div className="explore-header-right">
          <div className="explore-budget-section">
            <h3>Monthly Budget</h3>

            <div className="budget-amount">
              ${wishlistTotal.toFixed(2)} / ${budget}
            </div>

            <div className="budget-progress">
              <div
                className="budget-progress-fill"
                style={{
                  width: `${Math.min(budgetPercentage, 100)}%`,
                  backgroundColor:
                    remainingBudget < 0 ? "var(--error)" : "var(--success)",
                }}
              />
            </div>

            <div className="budget-progress-label">
              <span>
                ${Math.abs(remainingBudget).toFixed(2)}
                {remainingBudget < 0 ? " over budget" : " remaining"}
              </span>
            </div>
          </div>

          <div className="explore-stat">
            <p>Wishlist</p>
            <h2>{wishlist.length}</h2>
            <p>Items</p>
          </div>
        </div>
      </div>

      <div className="explore-searchbar">
        <input
          type="search"
          id="explore-search"
          placeholder="Search for products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
        />
      </div>
      <div className="explore-filters">
        <h2>Filter Recommendations</h2>

        <FilterChips
          options={[
            "My Purchase Interests",
            "By Price",
            "Within Budget",
            "All",
          ]}
          selected={
            activeFilter ||
            (search.trim() === "" ? "My Purchase Interests" : "All")
          }
          onSelect={setActiveFilter}
        />
      </div>

      <div className="explore-product-gallery">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => setSelectedProduct(product)}
            onAddToWishlist={handleAddToWishlist}
            isAdded={wishlist.some((item) => item.productId === product.id)}
            affordability={getAffordability(product)}
          />
        ))}
      </div>
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          affordability={getAffordability(selectedProduct)}
          savedItem={wishlist.find(
            (item) => item.productId === selectedProduct.id,
          )}
        />
      )}
    </div>
  );
}

export default Explore;
