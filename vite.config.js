import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { API_TARGET, rewriteOrigin, relaxCookiesForHttp } from './proxy-utils.js'

// Все запросы /api/* dev-сервер пересылает на бэкенд подруги.
// Подробнее, зачем это нужно, — в proxy-utils.js.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        secure: true,
        configure(proxy) {
          proxy.on('proxyReq', rewriteOrigin)
          proxy.on('proxyRes', relaxCookiesForHttp)
        },
      },
    },
  },
  preview: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', rewriteOrigin)
          proxy.on('proxyRes', relaxCookiesForHttp)
        },
      },
    },
  },
})
