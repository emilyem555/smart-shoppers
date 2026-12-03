import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./Navbar";
import "./App.css";
import Profile from "./Profile";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import SetPrefs from "./SetPrefs";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main className="page-container">
        <Routes>
          <Route path="/" element={<Navigate to="/explore" replace />} />

          <Route path="/explore" element={<h1>Explore</h1>} />

          <Route path="/wishlist" element={<h1>Wishlist</h1>} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/swipe" element={<h1>Swipe</h1>} />

          <Route path="/signin" element={<SignIn />} />

          <Route path="/signup" element={<SignUp />} />

          <Route path="/signup/prefs" element={<SetPrefs />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
