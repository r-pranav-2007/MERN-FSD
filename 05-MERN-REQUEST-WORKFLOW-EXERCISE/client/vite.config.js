import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// the Express server while developing; /api calls are forwarded to it
const BACKEND = 'http://localhost:5000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
