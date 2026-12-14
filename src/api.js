// Клиент для TravelHorizon API (сваггер: https://travelhorizon-1.onrender.com/api-docs).
// Все пути относительные (/api/...): их пересылает прокси, см. proxy-utils.js.

export class ApiError extends Error {
  constructor(status, data) {
    super((data && (data.error || data.message)) || `HTTP ${status}`)
    this.status = status
    this.data = data
    this.code = data?.code || data?.error || data?.status
  }
}

async function request(path, { method = 'GET', body, csrf } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (csrf) headers['X-CSRF-Token'] = csrf

  let res
  try {
    res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, { error: 'network' })
  }

  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { error: text.slice(0, 300) }
    }
  }
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

/* ---------- Публичные ---------- */

export const getContent = () => request('/api/content')

export async function getCatalog() {
  const data = await request('/api/catalog')
  // Если каталог ещё не загружен, бэкенд возвращает { catalog: null }
  return data?.catalog || { tours: [], experiences: [] }
}

// interest: general | partner | experience | horse | yurt | food | trek | canyon | eagle
export const sendContact = (enquiry) =>
  request('/api/contact', { method: 'POST', body: enquiry })

/* ---------- Клиент (CSRF-токен нужен для каждого POST) ---------- */

async function customerCsrf() {
  const { csrfToken } = await request('/api/customer/csrf')
  return csrfToken
}

async function customerPost(path, body) {
  const csrf = await customerCsrf()
  return request(path, { method: 'POST', body, csrf })
}

export const customer = {
  me: () => request('/api/customer/me'),
  register: ({ name, email, password, locale }) =>
    customerPost('/api/customer/register', { name, email, password, locale }),
  verifyEmail: ({ email, code, locale }) =>
    customerPost('/api/customer/verify-email', { email, code, locale }),
  resendCode: ({ email, locale }) => customerPost('/api/customer/resend-code', { email, locale }),
  login: ({ email, password, locale }) =>
    customerPost('/api/customer/login', { email, password, locale }),
  logout: () => customerPost('/api/customer/logout'),
  requestPasswordReset: ({ email, locale }) =>
    customerPost('/api/customer/password-reset/request', { email, locale }),
  confirmPasswordReset: ({ token, password }) =>
    customerPost('/api/customer/password-reset/confirm', { token, password }),
}

/* ---------- Админ (CSRF-токен берётся из GET /api/admin/session) ---------- */

async function adminCsrf() {
  const { csrfToken } = await request('/api/admin/session')
  return csrfToken
}

async function adminWrite(method, path, body) {
  const csrf = await adminCsrf()
  return request(path, { method, body, csrf })
}

export const admin = {
  login: ({ username, password }) =>
    request('/api/admin/login', { method: 'POST', body: { username, password } }),
  session: () => request('/api/admin/session'),
  logout: () => adminWrite('POST', '/api/admin/logout'),
  saveContent: (content) => adminWrite('PUT', '/api/admin/content', { content }),
  clearContent: () => adminWrite('DELETE', '/api/admin/content'),
  saveCatalog: (catalog) => adminWrite('PUT', '/api/admin/catalog', { catalog }),
  clearCatalog: () => adminWrite('DELETE', '/api/admin/catalog'),
}

export const LANGS = ['ru', 'en', 'ky']
export const TOUR_TAGS = ['trekking', 'water', 'culture']
export const EXPERIENCE_TOPICS = ['horse', 'yurt', 'trek', 'canyon', 'food', 'eagle']
export const INTERESTS = ['general', 'partner', 'experience', ...EXPERIENCE_TOPICS]
