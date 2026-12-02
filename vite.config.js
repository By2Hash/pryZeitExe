import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['brand/favicon.svg', 'brand/apple-touch-icon.png', 'brand/mark-ivory.png'],
      manifest: {
        name: 'zeit.exe — Accesorios',
        short_name: 'zeit.exe',
        description:
          'Accesorios y ropa con stock real. Elegí, armá tu pedido y coordinamos por WhatsApp.',
        lang: 'es-AR',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0C0B0A',
        background_color: '#0C0B0A',
        categories: ['shopping', 'lifestyle'],
        icons: [
          { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/brand/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,jpg,woff2}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/products'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'zeit-catalogo',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 4, maxAgeSeconds: 86_400 },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/products/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'zeit-productos',
              expiration: { maxEntries: 80, maxAgeSeconds: 2_592_000 },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
})
