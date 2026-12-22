import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

import './museum/museum.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
