import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './App.css'
import App from './App'
import { setupCustomAlert } from './customAlert'

// Override default window.alert setup to avoid Electron native alert focus bugs
setupCustomAlert();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
