import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

const BASE = '/municipality-admin/'

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Municipality Admin Dashboard',
        short_name: 'Municipality Admin',
        description: 'Internal municipality staff dashboard for waste management',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: BASE,
        scope: BASE,
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    }),
    {
      name: 'block-windows-paths',
      configureServer(server: any) {
        server.middlewares.use((req: any, res: any, next: any) => {
          try {
            const raw = req.url || ''
            if (raw.includes('%5C') || raw.includes('%5c') || raw.includes('\\')) {
              res.statusCode = 404
              res.end('Not found')
              return
            }
            let decoded = raw
            try {
              decoded = decodeURIComponent(raw)
            } catch {
              res.statusCode = 400
              res.end('Bad request')
              return
            }
            if (/^\/?[A-Za-z]:\\/.test(decoded) || /^\/?[A-Za-z]:\//.test(decoded)) {
              res.statusCode = 404
              res.end('Not found')
              return
            }
            next()
          } catch {
            next()
          }
        })
      }
    }
  ],
  server: {
    port: 3000,
    open: false,
    host:
    fs: {
      allow: [path.resolve(process.cwd())]
    },
    allowedHosts: [
      'citylinks.ir',
      'www.citylinks.ir',
      'rudsar.citylinks.ir',
      'localhost',
    ],
    proxy: {
      // Client calls /municipality-admin/api/* → backend :4000/*
      '/municipality-admin/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        secure: false,
        rewrite: (p) => p.replace(/^\/municipality-admin\/api/, '')
      },
      // Keep legacy /api proxy for local tooling
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
        secure: false,
        rewrite: (p) => p.replace(/^\/api/, '')
      }
    }
  }
})
