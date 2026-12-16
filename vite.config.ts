import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// GitHub Pages serves the site at /kuytu/, Vercel serves it at the root.
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/kuytu/' : '/',
  plugins: [react()],
})
