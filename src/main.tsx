import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
import './styles/base.css'
import './styles/sections.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)
