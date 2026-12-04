import './Auth.css';
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

function SignIn() {
    const [username, setUsername] = useState('');
    const [pass, setPass] = useState('');

    const navigate = useNavigate();

    function checkCred(username, password){
        // check if username exists
        // hash password
        // check hashed password with username's stored hash
        // if equal, navigate to their explore pg
        navigate('/explore');
        //  how do you make sure their data is stored?
    }

  return (
    <div className='auth-box'>
        <div id='sign-in'>
            <h2>Sign In</h2>
            <div id='username'>
                <label>username: </label>
                <input type='text' value={username} onChange={(e)=>setUsername(e.target.value)} placeholder='username'></input>
            </div>
            <div id='password'>
                <label>password: </label>
                <input type='password' value={pass} onChange={(e)=>setPass(e.target.value)} placeholder='password here'></input>
            </div>
            <button onClick={() => checkCred(username, pass)}>
                Sign In
            </button>
            <NavLink className="link" to="/signup">Don't have an account yet? Sign up here.</NavLink>
        </div>
    </div>
  )
}



export default SignIn;