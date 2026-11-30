import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import './automation'

// Les textures de signalétique sont dessinées sur canvas : attendre la police Montserrat avant le premier rendu.
const fonts = ['400', '600', '700'].map((w) => document.fonts.load(`${w} 40px Montserrat`))
Promise.race([Promise.all(fonts), new Promise((r) => setTimeout(r, 2500))]).finally(() => {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
})
