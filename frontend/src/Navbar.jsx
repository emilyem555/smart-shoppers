import { NavLink } from "react-router-dom";
import "./Navbar.css";
function Navbar() {
  return (
    <div className="navbar">
      <h2>Smart Shoppers</h2>

      <div className="navbar-links">
        <NavLink to="/explore">Explore</NavLink>
        <NavLink to="/wishlist">Wishlist</NavLink>
        <NavLink to="/profile">User</NavLink>
      </div>
    </div>
  );
}

export default Navbar;