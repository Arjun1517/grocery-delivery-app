import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Explicitly load environment variables
  // Vite automatically loads .env and .env.[mode] files
  // mode defaults to 'development' for serve, 'production' for build
})
