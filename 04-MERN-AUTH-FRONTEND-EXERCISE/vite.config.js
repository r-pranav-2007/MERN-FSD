import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// my Render URL, no slash at the end (change it in vercel.json too)
const BACKEND = 'https://mern-fsd-dj57.onrender.com'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
