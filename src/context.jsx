import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ApiError, customer, getCatalog, getContent, LANGS } from './api.js'
import { dictionary } from './i18n/dictionary.js'

/* ============ Язык + тексты сайта (GET /api/content) ============ */

const I18nContext = createContext(null)

function initialLang() {
  const saved = localStorage.getItem('lang')
  if (LANGS.includes(saved)) return saved
  const nav = (navigator.language || 'ru').slice(0, 2)
  return LANGS.includes(nav) ? nav : 'ru'
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)
  const [remote, setRemote] = useState({})

  useEffect(() => {
    getContent()
      .then((c) => setRemote(c || {}))
      .catch(() => setRemote({})) // тексты с бэка не обязательны: есть свои
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l) => {
    localStorage.setItem('lang', l)
    setLangState(l)
  }, [])

  const t = useCallback(
    (key, vars) => {
      let s = remote?.[lang]?.[key] ?? dictionary[lang]?.[key] ?? dictionary.ru[key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v)
      return s
    },
    [lang, remote],
  )

  // Текст ошибки API на текущем языке
  const errorText = useCallback(
    (err) => {
      if (!err) return ''
      if (!(err instanceof ApiError)) return err.message || t('err.unknown')
      if (err.status === 0) return t('err.network')
      const byCode = dictionary[lang]?.[`err.${err.code}`]
      if (byCode) return byCode
      const byStatus = dictionary[lang]?.[`err.${err.status}`]
      if (err.status === 400 && err.message && err.message !== 'HTTP 400')
        return `${byStatus} (${err.message})`
      return byStatus || err.message || t('err.unknown')
    },
    [lang, t],
  )

  const value = useMemo(() => ({ lang, setLang, t, errorText, remote, setRemote }), [lang, setLang, t, errorText, remote])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)

/** Поля тура/впечатления на текущем языке (с запасным вариантом). */
export function useFields() {
  const { lang } = useI18n()
  return useCallback(
    (item) => item?.fields?.[lang] || item?.fields?.en || Object.values(item?.fields || {})[0] || {},
    [lang],
  )
}

/* ============ Каталог (GET /api/catalog) ============ */

const CatalogContext = createContext(null)

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, catalog: null })

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }))
    getCatalog()
      .then((catalog) => setState({ loading: false, error: null, catalog }))
      .catch((error) => setState({ loading: false, error, catalog: null }))
  }, [])

  useEffect(load, [load])

  const value = useMemo(() => ({ ...state, reload: load }), [state, load])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)

/* ============ Клиент (сессия через cookie) ============ */

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const data = await customer.me()
      setUser(data.customer)
    } catch {
      setUser(null)
    } finally {
      setChecking(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const logout = useCallback(async () => {
    try {
      await customer.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({ user, setUser, checking, refresh, logout }), [user, checking, refresh, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
