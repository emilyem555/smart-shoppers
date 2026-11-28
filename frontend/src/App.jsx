import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import Nav from './Nav.jsx'
import Auth from './Auth.jsx'
import './App.css'

function App() {
  return (
    <div id='app-container'>
      <Nav />
      <Auth />
    </div>
  )
}

export default App
