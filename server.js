// Продакшен-сервер: отдаёт собранный фронт (папка dist) и проксирует /api на бэкенд.
// Запуск: npm run build && npm start
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { API_TARGET, rewriteOrigin, relaxCookiesForHttp } from './proxy-utils.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.set('trust proxy', true)

app.use(
  createProxyMiddleware({
    target: API_TARGET,
    changeOrigin: true,
    pathFilter: '/api',
    on: {
      proxyReq: rewriteOrigin,
      proxyRes(proxyRes, req) {
        const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https'
        if (!isHttps) relaxCookiesForHttp(proxyRes)
      },
    },
  }),
)

const dist = path.join(__dirname, 'dist')
app.use(express.static(dist))
// SPA: все остальные адреса отдают index.html, а маршрутами занимается React Router.
app.get(/.*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))

const port = process.env.PORT || 3000
app.listen(port, () => {
  console.log(`TravelHorizon front: http://localhost:${port}  (API -> ${API_TARGET})`)
})
