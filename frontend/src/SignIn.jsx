import './Auth.css';
import { NavLink } from "react-router-dom";

function SignIn() {
  return (
    <div id='auth-box'>
        <div id='sign-in'>
            <h2>Sign In</h2>
            <div id='username'>
                <label>username: </label>
                <input type='text' placeholder='username/email'></input>
            </div>
            <div id='password'>
                <label>password: </label>
                <input type='password' placeholder='password here'></input>
            </div>
            <button>Sign In</button>
            <NavLink className="link" to="/signup">Don't have an account yet? Sign up here.</NavLink>

        </div>
    </div>
  )
}

export default SignIn;
