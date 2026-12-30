import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build works from a domain root or a sub-folder (e.g. GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
})
