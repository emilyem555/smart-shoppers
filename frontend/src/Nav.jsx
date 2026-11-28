import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './Nav.css'

function Nav() {
  return (
    <div id='nav-container'>
      <h1 id='pg-title'>
        Smart Shoppers
      </h1>
     <div id='nav-tabs'>
      <div id='explore-tab'>
        Explore
      </div>
      <div id='wishlist-tab'>
        Wishlist
      </div>
      <div id='user-tab'>
        User
      </div>
     </div>
    </div>
  )
}

export default Nav;
