import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const rootElementId = 'root'

createRoot(document.getElementById(rootElementId)!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
