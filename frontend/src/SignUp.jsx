import './Auth.css';
import { NavLink } from "react-router-dom";


function SignUp() {
  return (
    <div id='auth-box'>
        <div id='sign-up'>
            <h2>Sign Up</h2>
            <div id='new-username'>
                <label>username: </label>
                <input type='text' placeholder='username here...'></input>
            </div>
            <div id='new-email'>
                <label>email: </label>
                <input type='email' placeholder='user@example.com'></input>
            </div>
            <div id='new-password'>
                <label>password: </label>
                <input type='password' placeholder='password here'></input>
            </div>
            <div id='new-password-retype'>
                <label>retype password: </label>
                <input type='password' placeholder='password here'></input>
            </div>
            <button>Sign Up</button>
            <NavLink className="link" to="/signin">Already have an account? Sign in here.</NavLink>
        </div>
    </div>
  )
}

export default SignUp;
