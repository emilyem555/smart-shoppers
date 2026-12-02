import { useState, useEffect } from "react";
import "./Explore.css";

const products = [
  {
    id: 1,
    title: "Product 1",
    description: "Product description",
    price: 50,
    thumbnail: "https://placehold.co/200x200",
  },
  {
    id: 2,
    title: "Product 2",
    description: "Another product description",
    price: 120,
    thumbnail: "https://placehold.co/200x200",
  },
  {
    id: 3,
    title: "Product 3",
    description: "Another product description 3",
    price: 200,
    thumbnail: "https://placehold.co/200x200",
  },
  {
    id: 4,
    title: "Product 4",
    description: "Another product description 4",
    price: 400,
    thumbnail: "https://placehold.co/200x200",
  },
];

function ProductCard({ product, onClick }) {
  return (
    <div className="explore-product-card" onClick={onClick}>
      <img
        className="explore-product-image"
        src={product.thumbnail}
        alt={product.title}
      />

      <div className="explore-product-details">
        <h2>{product.title}</h2>
        <p>Cost: {product.price}</p>

        <div className="explore-product-actions">
          <button>Add to Wishlist</button>
          <span>Within Budget</span>
        </div>
      </div>
    </div>
  );
}

function ProductModal({ product, onClose }) {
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
          <div>Within Budget</div>
          <div>Category: {product.category}</div>
          <div>Bought Recently</div>
        </div>
      </div>
    </div>
  );
}

function Explore() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  return (
    <div className="page-container explore">
      <div className="explore-header">
        <div className="explore-header-left">
          <h1>Explore Page For You</h1>
          <p>Find products that fit your shopping preferences</p>
        </div>
        <div className="explore-header-right">
          <div className="explore-stat">
            <p>Budget This Month</p>
            <p>F:650</p>
          </div>
          <div className="explore-stat">
            <p>Wishlist</p>
            <p>F:8 Items</p>
          </div>
        </div>
      </div>

      <div className="explore-searchbar">
        <input
          type="search"
          id="explore-search"
          placeholder="Search for products..."
        />
      </div>
      <div className="explore-filters">
        <h2>Filter Recommendations</h2>
        <div className="explore-filter-options">
          <button className="explore-filter-option"> All </button>
          <button className="explore-filter-option"> By Price </button>
          <button className="explore-filter-option"> Within Budget </button>
          <button className="explore-filter-option">
            {" "}
            My Purchase Intrests{" "}
          </button>
        </div>
      </div>

      <div className="explore-product-gallery">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => setSelectedProduct(product)}
          />
        ))}
      </div>
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}

export default Explore;
