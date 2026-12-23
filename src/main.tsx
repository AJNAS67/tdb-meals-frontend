import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { configureMockApi } from '@/api'
import { App } from '@/app/App'
import './index.css'

if (import.meta.env.DEV) window.configureMockApi = configureMockApi

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
