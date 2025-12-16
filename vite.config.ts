import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    VitePWA({
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,png,svg}'],
      }
    })
  ]
})