import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/300-italic.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource-variable/manrope'
import '@fontsource/caveat/400.css'
import './index.css'
import { createRoot } from 'react-dom/client'
import App from './App'
import { config } from './config'

for (const [name, value] of Object.entries(config.colors)) {
  document.documentElement.style.setProperty(`--${name}`, value)
}
document.title = `A Little Universe, for ${config.name}`

const root = createRoot(document.getElementById('root')!)
root.render(<div className="loader" role="status"><i />Gathering the stars</div>)

// Wait for type (with a ceiling) so headlines never flash in a fallback face.
Promise.race([
  Promise.all(['300 1em "Cormorant Garamond"', 'italic 300 1em "Cormorant Garamond"', '1em Caveat'].map((f) => document.fonts.load(f))),
  new Promise((r) => setTimeout(r, 2500)),
]).finally(() => root.render(<App />))
