import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { customer } from '../../api.js'
import { ErrorBox, Field, PageHead } from '../../components/ui.jsx'
import { useAuth, useI18n } from '../../context.jsx'

export default function Register() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', password2: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  if (user) return <Navigate to="/account" replace />

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const mismatch = form.password2 && form.password !== form.password2

  async function submit(e) {
    e.preventDefault()
    if (form.password !== form.password2) return
    setBusy(true)
    setError(null)
    try {
      // Ответ 202 verification_required: на почту приходит код, сессии пока нет
      await customer.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        locale: lang,
      })
      navigate(`/verify?email=${encodeURIComponent(form.email.trim())}`)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead title={t('auth.registerTitle')} />
      <section className="section container narrow-sm">
        <form className="panel form" onSubmit={submit}>
          <Field label={t('auth.name')}>
            <input className="input" required maxLength={100} value={form.name} onChange={set('name')} autoComplete="name" />
          </Field>
          <Field label={t('auth.email')}>
            <input className="input" type="email" required maxLength={254} value={form.email} onChange={set('email')} autoComplete="email" />
          </Field>
          <Field label={t('auth.password')} hint={t('auth.passwordHint')}>
            <input className="input" type="password" required minLength={12} maxLength={1024} value={form.password} onChange={set('password')} autoComplete="new-password" />
          </Field>
          <Field label={t('auth.password2')} hint={mismatch ? t('auth.passwordMismatch') : null}>
            <input
              className={`input ${mismatch ? 'input-error' : ''}`}
              type="password"
              required
              value={form.password2}
              onChange={set('password2')}
              autoComplete="new-password"
            />
          </Field>
          <ErrorBox error={error} />
          <button className="btn btn-primary btn-block" disabled={busy || mismatch}>
            {busy ? t('common.loading') : t('auth.register')}
          </button>
          <div className="form-links">
            <span>
              {t('auth.haveAccount')} <Link to="/login">{t('auth.login')}</Link>
            </span>
          </div>
        </form>
      </section>
    </>
  )
}
