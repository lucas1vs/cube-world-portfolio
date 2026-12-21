import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/rubik'
import { App } from './app/App.tsx'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado no index.html.')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
