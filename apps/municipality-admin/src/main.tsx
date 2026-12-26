import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { I18nProvider } from './i18n'
import './index.css'

const BASE = import.meta.env.BASE_URL || '/municipality-admin/'

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${BASE}sw.js`).catch(() => {
      /* ignore SW errors in non-PWA environments */
    })
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nProvider>
      <BrowserRouter basename={BASE.replace(/\/$/, '') || '/'}>
        <App />
      </BrowserRouter>
    </I18nProvider>
  </React.StrictMode>,
)
