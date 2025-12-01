// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // o el puerto que uses
    proxy: {
      '/api': {
        target: 'https://r-registraduria.onrender.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path // No reescribir la ruta
      }
    }
  }
})