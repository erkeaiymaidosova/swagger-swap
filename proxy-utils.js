// Общие настройки прокси для dev-сервера Vite (vite.config.js) и продакшен-сервера (server.js).
//
// Зачем нужен прокси:
// 1. Бэкенд TravelHorizon не отдаёт CORS-заголовки, поэтому браузер не даст
//    обратиться к нему напрямую с другого домена.
// 2. Для POST-запросов бэкенд проверяет заголовок Origin: он должен совпадать
//    с адресом самого бэкенда. Иначе ответ 403 "Request verification failed".
// 3. Сессия хранится в cookie с SameSite=Strict, а такие cookie работают,
//    только когда фронт и /api находятся на одном домене.
//
// Прокси решает все три проблемы: браузер ходит на /api своего же домена,
// а прокси пересылает запрос бэкенду и подменяет Origin.

export const API_TARGET =
  process.env.API_TARGET || 'https://travelhorizon-1.onrender.com'

export function rewriteOrigin(proxyReq) {
  if (proxyReq.getHeader('origin')) proxyReq.setHeader('origin', API_TARGET)
  if (proxyReq.getHeader('referer')) proxyReq.setHeader('referer', API_TARGET + '/')
}

// По обычному http (локальная разработка) Safari не сохраняет cookie с флагом Secure,
// поэтому для http этот флаг убираем. На https cookie остаются как есть.
export function relaxCookiesForHttp(proxyRes) {
  const cookies = proxyRes.headers['set-cookie']
  if (!cookies) return
  proxyRes.headers['set-cookie'] = cookies.map((c) => c.replace(/;\s*Secure/gi, ''))
}
