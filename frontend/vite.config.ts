import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Allow external connections for Docker
    port: 5173, // Vite's default port, matches docker-compose.dev.yml
    watch: {
      usePolling: true, // Enable polling for hot reload in Docker
    },
    hmr: {
      host: 'localhost', // HMR host for hot reload
    },
    proxy: {
      '/api': {
        target: 'http://backend:3001', // Target the backend service in Docker Compose
        changeOrigin: true,
      },
    },
  },
})
