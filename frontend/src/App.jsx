import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./Navbar";
import "./App.css";
import Profile from "./Profile";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main className="page-container">
        <Routes>
          <Route path="/" element={<Navigate to="/explore" />} />

          <Route path="/explore" element={<h1>Explore</h1>} />

          <Route path="/wishlist" element={<h1>Wishlist</h1>} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/swipe" element={<h1>Swipe</h1>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
