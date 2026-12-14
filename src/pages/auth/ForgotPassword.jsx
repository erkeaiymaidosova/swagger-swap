import { useState } from 'react'
import { Link } from 'react-router-dom'
import { customer } from '../../api.js'
import { ErrorBox, Field, PageHead, Success } from '../../components/ui.jsx'
import { useI18n } from '../../context.jsx'

export default function ForgotPassword() {
  const { t, lang } = useI18n()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await customer.requestPasswordReset({ email: email.trim(), locale: lang })
      setSent(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead title={t('auth.forgotTitle')} subtitle={t('auth.forgotText')} />
      <section className="section container narrow-sm">
        <form className="panel form" onSubmit={submit}>
          {sent ? (
            <>
              <Success>{t('auth.forgotSent')}</Success>
              <Link to="/reset-password" className="btn btn-ghost btn-block">
                {t('auth.resetTitle')} →
              </Link>
            </>
          ) : (
            <>
              <Field label={t('auth.email')}>
                <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </Field>
              <ErrorBox error={error} />
              <button className="btn btn-primary btn-block" disabled={busy}>
                {busy ? t('common.sending') : t('auth.forgotSend')}
              </button>
            </>
          )}
          <div className="form-links">
            <Link to="/login">← {t('auth.login')}</Link>
          </div>
        </form>
      </section>
    </>
  )
}
