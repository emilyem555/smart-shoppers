import './Auth.css';
import { NavLink, useNavigate } from "react-router-dom";


function SignUp() {

  const navigate = useNavigate();
  return (
    <div className='auth-box'>
        <div id='sign-up'>
            <h2>Sign Up</h2>
            <h3></h3>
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
            <button onClick={() => navigate('/signup/prefs')}>Sign Up</button>
            <NavLink className="link" to="/signin">Already have an account? Sign in here.</NavLink>
        </div>
    </div>
  )
}

function CreateAccount(username, email, password) {
    // check that the user doesn't already have an account using that email or username
    // if no such account exists, in the h3 put an error message
    // otherwise, hash the password and post the new user info.
    // if signed up, navigate to the setting prefs page.
}

export default SignUp;
