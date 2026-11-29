import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const { AQI_API_ORIGIN } = loadEnv(mode, process.cwd(), 'AQI_')
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': { target: AQI_API_ORIGIN || 'http://localhost:3000', changeOrigin: true },
      },
    },
  }
})
