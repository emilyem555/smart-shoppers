import './Auth.css';
import { NavLink, useNavigate } from "react-router-dom";
import {useState} from "react";
import validator from "validator";


function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [retypedPassword, setRetypedPassword] = useState("");
  const [error, setError] = useState("");


  const API_URL = "http://localhost:3000/api/users";
  let isValid = validator.isEmail(email) &&
    validator.isStrongPassword(password) &&
    password === retypedPassword &&
    username.trim() !== "";
  
    function updateUsername(newUsername) {
        setUsername(newUsername);
        setError("");
    }

    function updatePassword(newPass) {
        setPassword(newPass);
        if(retyped && password && retyped != password){
            setError("Passwords do not match");
        } else {
            setError("")
        }
    }

    function updateEmail(newEmail) {
        setEmail(newEmail);
        setError("");
    }


  async function signup(email, username, password) {
    if(!validator.isEmail(email)) {
        document.getElementById('retype-err').textContent = "Make sure email is in correct format before submitting.";
        return;
    }
    if(!validator.isStrongPassword(password)) {
        document.getElementById('retype-err').textContent = "Weak password. Password must be at least 8 characters with one uppercase, lowecase, and one symbol.";
        return;
    }
    const response = await fetch(`${API_URL}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email, 
            username,
            password
        })
    });

    const data = await response.json();

    if (!response.ok) {
        if(data.message.includes("duplicate")) {
            setError("There is already an account with that username or email.");
        } else {
            setError("There was an error. Try again.");
        }
    } else {
        navigate('/signup/prefs');
    }
}

    function checkPassword(retyped) {
        setRetypedPassword(retyped);
        if(retyped && password && retyped != password){
            setError("Passwords do not match");
        } else {
            setError("")
        }
    }

  return (
    <div className='auth-box'>
        <div id='sign-up'>
            <h2>Sign Up</h2>
            <form id='info-section' onSubmit={(e) => {
                e.preventDefault();
                signup(email, username.trim(), password);
            }}>
                <div id='new-username'>
                    <label>Username </label>
                    <input type='text' value={username} onChange={(e)=>updateUsername(e.target.value)} placeholder='username here...'></input>
                </div>
                <div id='new-email'>
                    <label>Email </label>
                    <input type='email' value={email} onChange={(e)=>updateEmail(e.target.value)}placeholder='user@example.com'></input>
                </div>
                <div id='new-password'>
                    <label>Password </label>
                    <input type='password' value={password} onChange={(e)=>updatePassword(e.target.value)} placeholder='password here'></input>
                    <label style={{fontSize:'10px'}}>At least 8 characters, including uppercase, lowercase, and a symbol.</label>   
                </div>
                <div id='new-password-retype'>
                    <label>Re-type password </label>
                    <input type='password' value={retypedPassword} onChange={(e)=>checkPassword(e.target.value)} placeholder='password here'></input>   
                </div>
                <div className='footer'>
                    {error && (
                    <div className="form-error" role="alert">
                        {error}
                    </div>
                    )}
                    <button id='sign-up-btn' type="submit" disabled = {!isValid}>
                            Sign Up
                    </button>
                    <div className='switch-pgs'>Already have an account? <NavLink className="link" to="/signin">Sign in here.</NavLink></div>
                </div>
            </form>
        </div>
    </div>
  )
}



export default SignUp;
