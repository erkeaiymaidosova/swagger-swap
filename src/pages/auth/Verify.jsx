import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { customer } from '../../api.js'
import { ErrorBox, Field, PageHead, Success } from '../../components/ui.jsx'
import { useAuth, useI18n } from '../../context.jsx'

export default function Verify() {
  const { t, lang } = useI18n()
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get('email') || '')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [info, setInfo] = useState(params.get('need') ? t('auth.needVerify') : '')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const data = await customer.verifyEmail({ email: email.trim(), code: code.trim(), locale: lang })
      setUser(data.customer)
      navigate('/account')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    setError(null)
    try {
      const data = await customer.resendCode({ email: email.trim(), locale: lang })
      setInfo(t('auth.resent'))
      setCooldown(data?.retryAfterSeconds || 60)
    } catch (err) {
      setError(err)
    }
  }

  return (
    <>
      <PageHead title={t('auth.verifyTitle')} />
      <section className="section container narrow-sm">
        <form className="panel form" onSubmit={submit}>
          {email && <p className="muted">{t('auth.verifyText', { email })}</p>}
          {info && <Success>{info}</Success>}
          {!params.get('email') && (
            <Field label={t('auth.email')}>
              <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
          )}
          <Field label={t('auth.code')}>
            <input
              className="input input-code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </Field>
          <ErrorBox error={error} />
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? t('common.loading') : t('auth.verify')}
          </button>
          <button type="button" className="btn btn-ghost btn-block" disabled={!email || cooldown > 0} onClick={resend}>
            {cooldown > 0 ? t('auth.resendIn', { s: cooldown }) : t('auth.resend')}
          </button>
        </form>
      </section>
    </>
  )
}
