import './Auth.css';
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import validator from "validator";

function SignIn() {
    const [username, setUsername] = useState('');
    const [pass, setPass] = useState('');

    const navigate = useNavigate();
    const API_URL = "http://localhost:3000/api/users/signin";

    let isValid = pass.trim !== "" && username.trim() !== "";

    function updateUsername(newUsername) {
        setUsername(newUsername);
        document.getElementById('failed-signin-mesg').textContent = "";
    }

    function updatePassword(newPass) {
        setPass(newPass);
        document.getElementById('failed-signin-mesg').textContent = "";
    }

    async function signin(username, password) {
        const response = await fetch(`${API_URL}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            if(response.status == 401) {
                document.getElementById('failed-signin-mesg').textContent = "Wrong username or password.";
            } else {
                throw new Error(data.message || "Signin failed");
            }
        } else {
            navigate('/explore');
        }

        return data;
    }

  return (
    <div className='auth-box'>
        <div id='sign-in'>
            <h2>Sign In</h2>
            <div id="user-pass-section">
                <div id='username'>
                    <label>Username </label>
                    <input type='text'required value={username} onChange={(e)=>updateUsername(e.target.value)} placeholder='username'></input>
                </div>
                <div id='password'>
                    <label>Password </label>
                    <input type='password' required value={pass} onChange={(e)=>updatePassword(e.target.value)} placeholder='password here'></input>
                </div>
            </div>
            <div className="footer">
                <div id="failed-signin-mesg">
                
                </div>
                <button disabled={!isValid} id="sign-in-btn" onClick={() => signin(username, pass)}>
                    Sign In
                </button>
                <div className='switch-pgs'>Don't have an account yet? <NavLink className="link" to="/signup">Sign up here.</NavLink></div>
            </div>
        </div>
    </div>
  )
}

export default SignIn;