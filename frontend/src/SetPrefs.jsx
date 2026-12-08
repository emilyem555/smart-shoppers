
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
  const [interests, setInterests] = useState(saved.interests ?? []);

  const [limitRows, setLimitRows] = useState([
  { category: "Clothing", amount: "5" }
]);

  // Update the purchase limit for the selected category
function handleInterest(item) {

    if (interests.includes(item)) {
      setInterests(interests.filter((interest) => interest !== item));
    } else {
      setInterests([...interests, item]);
    }
  }

  function handleLimitChange(index, field, value) {
  setLimitRows((prev) =>
    prev.map((row, i) =>
      i === index
        ? { ...row, [field]: value }
        : row
    )
  );
}

function handleAddLimit() {
  setLimitRows((prev) => [
    ...prev,
    { category: "", amount: "" }
  ]);
}

function handleDeleteLimit(index) {
  setLimitRows((prev) =>
    prev.filter((_, i) => i !== index)
  );
}

  
async function handleSubmit() {
  try {
    if (!saved.isAuthenticated) {
      throw new Error("Please sign in first.");
    }

    const updatedLimits = {};

    limitRows.forEach((row) => {
      if (row.category && row.amount !== "") {
        updatedLimits[row.category] = Number(row.amount);
      }
    });

    await saved.savePreferences(
      budget,
      updatedLimits,
      interests
    );

    navigate("/explore");

  } catch (error) {
    alert(error.message);
  }
}

  return (
    <div className="auth-box">
      <div id="prefs-box">
        <div className="profile-section">
          <h2>Set Your Preferences</h2>
        </div>

        <div id="set-budget" className="profile-section">
          <h3>Monthly Budget ($)</h3>
          <input
            type="number"
            min="0"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>

        {/* <div id="limit-section" className="profile-section">
          <h3>Max Purchases (Per Month)</h3>

          {limitRows.map((row, index) => (
          <div
            key={index}
            id="set-purchase-limit"
            className="purchase-limit"
          >
            <select
              value={row.category}
              onChange={(e) =>
                handleLimitChange(index, "category", e.target.value)
              }
            >
              <option value="" disabled>
                Select Category
              </option>

              {categories.map((item) => (
                <option
                  key={item}
                  value={item}
                  disabled={limitRows.some(
                    (other, i) => i !== index && other.category === item
                  )}
                >
                  {item}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              step="1"
              value={row.amount}
              placeholder="Not set"
              onChange={(e) =>
                handleLimitChange(index, "amount", e.target.value)
              }
            />

            <button
              id="delete-limit"
              type="button"
              disabled={limitRows.length <= 1}
              onClick={() => handleDeleteLimit(index)}
            >
              X
            </button>
          </div>
        ))}
          <button id="add-limit-btn"
                  onClick={handleAddLimit}
                  disabled={limitRows.length >= categories.length}>
                  Add Limit
          </button>
        </div> */}

        <div id="set-interests" className="profile-section">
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
         <button
           id="set-prefs"
           type="button"
           onClick={handleSubmit}
           disabled={saved.loading || !saved.isAuthenticated}
         >
          {saved.loading ? "Loading..." : "Finish Signup"}
         </button>

        {saved.error && (
           <p role="alert">{saved.error}</p>
         )}
        </div>
      </div>
    </div>
  );
}

export default SetPrefs;
