import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './lower.css'
import './site.css'
import './layout.css'

// Preserve bookmarks to the former embedded demo.
if (location.hash === '#demo') location.replace('./playground.html')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
