import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'PETWAY 同行计划',
      short_name: 'PETWAY',
      description: '谨慎出发的人与动物准备工具',
      lang: 'zh-CN',
      theme_color: '#168B7A',
      background_color: '#F4F3EC',
      display: 'standalone',
      start_url: '/prototype',
      icons: [
        { src: '/icons/petway-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/petway-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{html,js,css,webp,png}'],
      globIgnores: ['**/icons/*.png', '**/media/pawmemo/**'],
      navigateFallback: '/index.html',
    },
  })],
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
  },
})
