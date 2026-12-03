import { useState, useEffect } from "react";
import "./Explore.css";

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
  // Product info
  const [products, setProducts] = useState([]);

  // Search product
  const [search, setSearch] = useState("");

  // Open detailed view of product
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Filter search results
  const [activeFilter, setActiveFilter] = useState("All");

  // Fetch data from API
  useEffect(() => {
    fetch("http://localhost:3000/api/products")
      .then((response) => response.json())
      .then((data) => {
        // Get product data from API
        setProducts(data.products);
      })
      .catch((error) => console.error(error));
  }, []);

  // Filter products
  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase()),
  );

  if (activeFilter == "By Price") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }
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
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="explore-filters">
        <h2>Filter Recommendations</h2>
        <div className="explore-filter-options">
          <button
            className="explore-filter-option"
            onClick={() => setActiveFilter("All")}
          >
            {" "}
            All{" "}
          </button>
          <button
            className="explore-filter-option"
            onClick={() => setActiveFilter("By Price")}
          >
            {" "}
            By Price{" "}
          </button>
          <button className="explore-filter-option"> Within Budget </button>
          <button className="explore-filter-option">
            {" "}
            My Purchase Intrests{" "}
          </button>
        </div>
      </div>

      <div className="explore-product-gallery">
        {filteredProducts.map((product) => (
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
