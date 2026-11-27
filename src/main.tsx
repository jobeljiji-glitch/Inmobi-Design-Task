import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { router } from './routes.tsx'

// Reveal icons only once the subset font is usable (see .icon in index.css).
document.fonts
  .load('24px "Material Symbols Rounded"', 'check')
  .then((faces) => {
    if (faces.length) document.documentElement.classList.add('icons-ready')
  })
  .catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
