import "./Auth.css";
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import validator from "validator";
import { useBudget } from "./BudgetContext.jsx";

function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [retypedPassword, setRetypedPassword] = useState("");
  const [error, setError] = useState("");
  const { setAuthSession } = useBudget();

  const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/users`;
  let isValid =
    validator.isEmail(email) &&
    validator.isStrongPassword(password) &&
    password === retypedPassword &&
    username.trim() !== "";

  function updateUsername(newUsername) {
    setUsername(newUsername);
    setError("");
  }

  function updatePassword(newPass) {
    setPassword(newPass);

    if (retypedPassword && retypedPassword !== newPass) {
      setError("Passwords do not match");
    } else {
      setError("");
    }
  }

  function updateEmail(newEmail) {
    setEmail(newEmail);
    setError("");
  }

  async function signup(email, username, password) {
    if (!validator.isEmail(email)) {
      setError("Please enter a valid email.");
      return;
    }

    if (!validator.isStrongPassword(password)) {
      setError("Please enter a strong password.");
      return;
    }
    const response = await fetch(`${API_URL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        username,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.message.includes("duplicate")) {
        setError("There is already an account with that username or email.");
      } else {
        setError("There was an error. Try again.");
      }
    } else {
      setAuthSession(data);
      navigate("/signup/prefs");
    }
  }

  function checkPassword(retyped) {
    setRetypedPassword(retyped);
    if (retyped && password && retyped != password) {
      setError("Passwords do not match");
    } else {
      setError("");
    }
  }

  return (
    <div className="auth-box">
      <div id="sign-up">
        <h2>Sign Up</h2>
        <form
          id="info-section"
          onSubmit={(e) => {
            e.preventDefault();
            signup(email, username.trim(), password);
          }}
        >
          <div id="new-username">
            <label>Username </label>
            <input
              type="text"
              value={username}
              onChange={(e) => updateUsername(e.target.value)}
              placeholder="username here..."
            ></input>
          </div>
          <div id="new-email">
            <label>Email </label>
            <input
              type="email"
              value={email}
              onChange={(e) => updateEmail(e.target.value)}
              placeholder="user@example.com"
            ></input>
          </div>
          <div id="new-password">
            <label>Password </label>
            <input
              type="password"
              value={password}
              onChange={(e) => updatePassword(e.target.value)}
              placeholder="password here"
            ></input>
            <label style={{ fontSize: "10px" }}>
              At least 8 characters, including uppercase, lowercase, and a
              symbol.
            </label>
          </div>
          <div id="new-password-retype">
            <label>Re-type password </label>
            <input
              type="password"
              value={retypedPassword}
              onChange={(e) => checkPassword(e.target.value)}
              placeholder="password here"
            ></input>
          </div>
          <div className="footer">
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button id="sign-up-btn" type="submit" disabled={!isValid}>
              Sign Up
            </button>
            <div className="switch-pgs">
              Already have an account?{" "}
              <NavLink className="link" to="/signin">
                Sign in here.
              </NavLink>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignUp;
