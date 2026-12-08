import { useState, useEffect } from "react";
import { useBudget } from "./BudgetContext.jsx";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

function Profile() {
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

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const saved = useBudget();
  const isAuthenticated = saved.isAuthenticated;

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

  function handleInterest(item) {
    if (!editing || saving) {
      return;
    }

    if (interests.includes(item)) {
      setInterests(
        interests.filter((interest) => interest !== item)
      );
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

  async function handleSave() {
    if (saving) {
      return;
    }

    setSaving(true);

    try {
      await saved.savePreferences(
        budget,
        limits,
        interests
      );

      setEditing(false);
    } catch (error) {
      alert(error.message || "Could not save preferences.");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setBudget(saved.budget);
    setLimits(saved.limits);
    setInterests(saved.interests);
    setEditing(false);
  }

  function handleAuthClick() {
    if (isAuthenticated) {
      setShowLogout(true);
    } else {
      navigate("/signin");
    }
  }

  async function handleLogout() {
    try {
      await saved.logout();
      setShowLogout(false);
      navigate("/signin");
    } catch (error) {
      alert(error.message || "Could not log out.");
    }
  }

  if (saved.loading) {
    return <p>Loading profile...</p>;
  }

  if (saved.error) {
    return <p role="alert">{saved.error}</p>;
  }

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {saved.username?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="profile-info">
            <h2>{saved.username}</h2>
            <p>{saved.email}</p>
          </div>

          {!editing && (
            <button
              className="edit-button"
              onClick={handleEdit}
            >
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
            step="0.01"
            value={budget}
            readOnly={!editing || saving}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>

        {/* <div className="profile-section">
          <h3>Max Purchases (Per Month)</h3>

          <div className="purchase-limit">
            <select
              value={category}
              disabled={saving}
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
              readOnly={!editing || saving}
              onChange={handleLimitChange}
            />
          </div>
        </div> */}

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
                aria-pressed={interests.includes(item)}
                disabled={saving}
                onClick={() => handleInterest(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {editing ? (
          <div className="profile-buttons">
            <button
              className="save-button"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              className="cancel-button"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="logout-button"
            onClick={handleAuthClick}
          >
            {isAuthenticated ? "Log out" : "Log in"}
          </button>
        )}
      </div>

      {showLogout && (
        <div className="logout-overlay">
          <div className="logout-modal">
            <div className="profile-avatar">
              {saved.username?.charAt(0).toUpperCase() || "U"}
            </div>

            <h2>Log out?</h2>
            <p>Are you sure you want to log out of your account?</p>

            <div className="logout-actions">
              <button onClick={handleLogout}>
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