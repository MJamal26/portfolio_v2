import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Self-hosted fonts (D-04): same-origin, so nothing render-blocks on a third-party
// stylesheet. Manrope is one variable file (400–800); Playfair is only ever used as
// italic 400 and JetBrains Mono at 400/500. unicode-range keeps downloads to latin.
import '@fontsource-variable/manrope/wght.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/playfair-display/latin-400-italic.css'
import './index.css'
import App from './App.tsx'

// A deploy replaces the hashed chunks, so a tab opened before it can fail to load
// a lazy chunk (/projects, the case study, the hero canvas). Reload once per session
// to pick up the new build; the flag stops a loop if a chunk is really missing.
window.addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem('chunk-reload')) return;
  sessionStorage.setItem('chunk-reload', '1');
  event.preventDefault();
  window.location.reload();
});

// Mark lazy images as loaded once they finish loading
document.addEventListener('load', (e) => {
  const el = e.target;
  if (el instanceof HTMLImageElement && el.loading === 'lazy') {
    el.setAttribute('data-loaded', '');
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
