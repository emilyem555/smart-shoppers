
import './Auth.css';
import './Profile.css';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBudget } from "./BudgetContext.jsx";

function SetPrefs() {
  const navigate = useNavigate();

  const categories = [
    "Clothing",
    "Electronics",
    "Books",
    "Health",
    "Home",
    "Beauty",
    "Sports",
    "Food & Drink",
    "Accessories",
    "Shoes"
  ];

  const saved = useBudget();

  const [budget, setBudget] = useState(saved.budget ?? 0);
  const [limits, setLimits] = useState(saved.limits ?? {});
  const [interests, setInterests] = useState(saved.interests ?? []);

  const [category, setCategory] = useState("Clothing");

  // Update the purchase limit for the selected category
function handleInterest(item) {

    if (interests.includes(item)) {
      setInterests(interests.filter((interest) => interest !== item));
    } else {
      setInterests([...interests, item]);
    }
  }

  function handleLimitChange(event) {
    setLimits({
      ...limits,
      [category]: event.target.value
    });
  }

  
function handleSubmit() {
  if (budget === "" || Number(budget) < 0) {
    alert("Please enter a valid budget.");
    return;
  }

  for (const value of Object.values(limits)) {
    if (
      value !== "" &&
      (!Number.isInteger(Number(value)) || Number(value) < 0)
    ) {
      alert("Purchase limits must be whole numbers.");
      return;
    }
  }

  saved.savePreferences(budget, limits, interests);
  navigate("/explore");
}

  return (
    <div className="auth-box">
      <div id="prefs-box">
        <div className="profile-section">
          <h2>Set Your Preferences</h2>
        </div>

        <div className="profile-section">
          <h3>Monthly Budget ($)</h3>
          <input
            type="number"
            min="0"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>

        <div className="profile-section">
          <h3>Max Purchases (Per Month)</h3>

          <div className="purchase-limit">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              step="1"
              value={limits[category] ?? ""}
              placeholder="Not set"
              onChange={handleLimitChange}
            />
          </div>
        </div>

        <div className="profile-section">
          <div className="interests-header">
            <h3>Purchase Interests</h3>
            <span>{interests.length} selected</span>
          </div>

          <div className="interests-list">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={
                  interests.includes(item)
                    ? "interest selected"
                    : "interest"
                }
                onClick={() => handleInterest(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div id="submit-section">
          <button id="set-prefs" type="button" onClick={handleSubmit}>
            Finish Signup
          </button>
        </div>
      </div>
    </div>
  );
}

export default SetPrefs;
