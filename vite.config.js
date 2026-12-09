import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router)/, priority: 20 },
            { name: 'charts', test: /node_modules[\\/]recharts/, priority: 15 },
            { name: 'icons', test: /node_modules[\\/]lucide-react/, priority: 10 },
          ],
        },
      },
    },
  },
})
