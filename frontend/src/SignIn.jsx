import "./Auth.css";
import { useBudget } from "./BudgetContext.jsx";
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import validator from "validator";

function SignIn() {
  const [username, setUsername] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const { setAuthSession } = useBudget();

  const navigate = useNavigate();
  const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/users/signin`;

  let isValid = pass.trim() !== "" && username.trim() !== "";

  function updateUsername(newUsername) {
    setUsername(newUsername);
    setError("");
  }

  function updatePassword(newPass) {
    setPass(newPass);
    setError("");
  }

  async function signin(username, password) {
    const response = await fetch(`${API_URL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        setError("Wrong username or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } else {
      setAuthSession(data);
      navigate("/explore");
    }

    return data;
  }

  return (
    <div className="auth-box">
      <div id="sign-in">
        <h2>Sign In</h2>
        <form
          id="user-pass-section"
          onSubmit={(e) => {
            e.preventDefault();
            signin(username, pass);
          }}
        >
          <div id="username">
            <label>Username </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => updateUsername(e.target.value)}
              placeholder="username"
            ></input>
          </div>
          <div id="password">
            <label>Password </label>
            <input
              type="password"
              required
              value={pass}
              onChange={(e) => updatePassword(e.target.value)}
              placeholder="password here"
            ></input>
          </div>
          <div className="footer">
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button type="submit" disabled={!isValid} id="sign-in-btn">
              Sign In
            </button>
            <div className="switch-pgs">
              Don't have an account yet?{" "}
              <NavLink className="link" to="/signup">
                Sign up here.
              </NavLink>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignIn;
