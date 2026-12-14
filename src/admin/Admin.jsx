import { useCallback, useEffect, useState } from 'react'
import { admin } from '../api.js'
import { ErrorBox, Field, Loader, PageHead } from '../components/ui.jsx'
import { useI18n } from '../context.jsx'
import CatalogEditor from './CatalogEditor.jsx'
import ContentEditor from './ContentEditor.jsx'
import JsonEditor from './JsonEditor.jsx'

function AdminLogin({ onDone }) {
  const { t } = useI18n()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await admin.login({ username, password })
      onDone()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <p className="muted">{t('admin.loginText')}</p>
      <Field label={t('admin.username')}>
        <input className="input" required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
      </Field>
      <Field label={t('admin.password')}>
        <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </Field>
      <ErrorBox error={error} />
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? t('common.loading') : t('admin.login')}
      </button>
    </form>
  )
}

export default function Admin() {
  const { t } = useI18n()
  const [state, setState] = useState('checking') // checking | guest | authed
  const [tab, setTab] = useState('catalog')
  const [error, setError] = useState(null)

  const check = useCallback(() => {
    setState('checking')
    admin
      .session()
      .then(() => setState('authed'))
      .catch((err) => {
        if (err.status !== 401) setError(err)
        setState('guest')
      })
  }, [])

  useEffect(check, [check])

  async function logout() {
    try {
      await admin.logout()
    } catch (err) {
      setError(err)
    }
    setState('guest')
  }

  return (
    <>
      <PageHead title={t('admin.title')} />
      <section className={`section container ${state === 'authed' ? '' : 'narrow-sm'}`}>
        {state === 'checking' && <Loader />}
        <ErrorBox error={error} />
        {state === 'guest' && <AdminLogin onDone={() => { setError(null); check() }} />}
        {state === 'authed' && (
          <>
            <div className="admin-bar">
              <div className="tabs" role="tablist">
                {['catalog', 'content', 'json'].map((k) => (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={tab === k}
                    className={`tab ${tab === k ? 'active' : ''}`}
                    onClick={() => setTab(k)}
                  >
                    {t(`admin.tab${k[0].toUpperCase()}${k.slice(1)}`)}
                  </button>
                ))}
              </div>
              <button className="btn btn-ghost btn-small" onClick={logout}>
                {t('admin.logout')}
              </button>
            </div>
            {tab === 'catalog' && <CatalogEditor />}
            {tab === 'content' && <ContentEditor />}
            {tab === 'json' && <JsonEditor />}
          </>
        )}
      </section>
    </>
  )
}
