import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import Nav from './Nav.jsx'
import './Auth.css'

function Auth() {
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
            <a>Already have an account? Sign in here.</a>
        </div>
        {/* <div id='sign-in'>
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
            <a>Don't have an account yet? Sign up here.</a>

        </div> */}
    </ div>
  )
}

export default Auth;
