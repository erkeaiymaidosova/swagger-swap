import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { customer } from '../../api.js'
import { ErrorBox, Field, PageHead } from '../../components/ui.jsx'
import { useAuth, useI18n } from '../../context.jsx'

export default function Login() {
  const { t, lang } = useI18n()
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (user) return <Navigate to="/account" replace />

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const data = await customer.login({ email: email.trim(), password, locale: lang })
      setUser(data.customer)
      navigate('/account')
    } catch (err) {
      // 403 + status=verification_required: аккаунт есть, но email не подтверждён
      if (err.status === 403 && err.data?.status === 'verification_required') {
        navigate(`/verify?email=${encodeURIComponent(email.trim())}&need=1`)
        return
      }
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead title={t('auth.loginTitle')} />
      <section className="section container narrow-sm">
        <form className="panel form" onSubmit={submit}>
          <Field label={t('auth.email')}>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Field label={t('auth.password')}>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          <ErrorBox error={error} />
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? t('common.loading') : t('auth.login')}
          </button>
          <div className="form-links">
            <Link to="/forgot-password">{t('auth.forgot')}</Link>
            <span>
              {t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link>
            </span>
          </div>
        </form>
      </section>
    </>
  )
}
