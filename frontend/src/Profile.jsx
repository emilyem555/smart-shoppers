
import { useState, useEffect } from "react";
import { useBudget } from "./BudgetContext.jsx";

import "./Profile.css";

function Profile() {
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
  

  const [editing, setEditing] = useState(false);

 
  const saved = useBudget();

  const [budget, setBudget] = useState(saved.budget);
  const [limits, setLimits] = useState(saved.limits);
  const [interests, setInterests] = useState(saved.interests);

  const [category, setCategory] = useState("Clothing");
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    if (!editing) {
      setBudget(saved.budget);
      setLimits(saved.limits);
      setInterests(saved.interests);
    }
   }, [saved.budget, saved.limits, saved.interests, editing]);

   function handleEdit() {
     setEditing(true);
    }



  function handleEdit() {
    setEditing(true);
  }

  function handleInterest(item) {
    if (!editing) {
      return;
    }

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

  
function handleSave() {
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
  setEditing(false);
}


  function handleCancel() {
    setBudget(saved.budget);
    setLimits(saved.limits);
    setInterests(saved.interests);
    setEditing(false);
  }

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">U</div>

          <div className="profile-info">
            <h2>Default Username</h2>
            <p>user@example.com</p>
          </div>

          {!editing && (
            <button className="edit-button" onClick={handleEdit}>
              Edit
            </button>
          )}
        </div>

        <hr />

        <h2>Shopping Preferences</h2>

        <div className="profile-section">
          <h3>Monthly Budget ($)</h3>
          <input
            type="number"
            min="0"
            value={budget}
            readOnly={!editing}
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
              readOnly={!editing}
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

        {editing ? (
          <div className="profile-buttons">
            <button className="save-button" onClick={handleSave}>
              Save Changes
            </button>

            <button className="cancel-button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        ) : (
          <button className="logout-button" onClick={() => setShowLogout(true)} >
            Log out
          </button>
        )}
      </div>

        {showLogout && (
         <div className="logout-overlay">
         <div className="logout-modal">
         <div className="profile-avatar">U</div>

         <h2>Log out ?</h2>
         <p>Are you sure you want to log out of your account?</p>
         <div className="logout-actions">
         <button
           onClick={() => {
             setShowLogout(false);
             setLoggedOut(true);
            }}
        >
          Log out
        </button>

        <button onClick={() => setShowLogout(false)}>
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default Profile;

