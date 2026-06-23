import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// StrictMode is intentionally omitted: the persistent WebGL canvas + Lenis +
// ScrollTrigger pipeline must initialise exactly once. useGSAP handles its own
// cleanup and the scene/smooth-scroll hooks dispose deterministically.
createRoot(document.getElementById('root')).render(<App />)
