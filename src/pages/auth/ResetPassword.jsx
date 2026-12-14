import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { customer } from '../../api.js'
import { ErrorBox, Field, PageHead, Success } from '../../components/ui.jsx'
import { useAuth, useI18n } from '../../context.jsx'

// Страница открывается по ссылке из письма: /reset-password?token=...
// Токен можно вставить и вручную, если ссылка в письме ведёт на сайт подруги.
export default function ResetPassword() {
  const { t } = useI18n()
  const { setUser } = useAuth()
  const [params] = useSearchParams()
  const [token, setToken] = useState(params.get('token') || '')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(false)
  const mismatch = password2 && password !== password2

  async function submit(e) {
    e.preventDefault()
    if (password !== password2) return
    setBusy(true)
    setError(null)
    try {
      await customer.confirmPasswordReset({ token: token.trim(), password })
      setUser(null) // бэкенд завершает все сессии
      setDone(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead title={t('auth.resetTitle')} subtitle={done ? null : t('auth.resetText')} />
      <section className="section container narrow-sm">
        <form className="panel form" onSubmit={submit}>
          {done ? (
            <>
              <Success>{t('auth.resetDone')}</Success>
              <Link to="/login" className="btn btn-primary btn-block">
                {t('auth.login')}
              </Link>
            </>
          ) : (
            <>
              {!params.get('token') && (
                <Field label={t('auth.token')}>
                  <input className="input" required pattern="[A-Za-z0-9_\-]{43}" value={token} onChange={(e) => setToken(e.target.value)} />
                </Field>
              )}
              <Field label={t('auth.newPassword')} hint={t('auth.passwordHint')}>
                <input className="input" type="password" required minLength={12} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
              </Field>
              <Field label={t('auth.password2')} hint={mismatch ? t('auth.passwordMismatch') : null}>
                <input className={`input ${mismatch ? 'input-error' : ''}`} type="password" required value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" />
              </Field>
              <ErrorBox error={error} />
              <button className="btn btn-primary btn-block" disabled={busy || mismatch}>
                {busy ? t('common.sending') : t('auth.resetSave')}
              </button>
            </>
          )}
        </form>
      </section>
    </>
  )
}
