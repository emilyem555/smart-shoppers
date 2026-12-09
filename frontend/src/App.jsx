import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useBudget } from "./BudgetContext";
import Navbar from "./Navbar";
import "./App.css";
import Profile from "./Profile";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import SetPrefs from "./SetPrefs";
import Explore from "./Explore";
import Wishlist from "./pages/Wishlist";

function SessionRedirect() {
  const navigate = useNavigate();

  const { sessionExpired, setSessionExpired } = useBudget();

  useEffect(() => {
    if (sessionExpired) {
      navigate("/signin", { replace: true });
      setSessionExpired(false);
    }
  }, [sessionExpired, navigate, setSessionExpired]);

  return null;
}
function App() {
  const { accessToken } = useBudget();
  return (
    <BrowserRouter>
      <SessionRedirect />
      <Navbar />

      <main className="page-container">
        <Routes>
          <Route
            path="/"
            element={
              <Navigate to={accessToken ? "/explore" : "/signin"} replace />
            }
          />

          <Route path="/explore" element={<Explore />} />

          <Route path="/wishlist" element={<Wishlist />} />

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
