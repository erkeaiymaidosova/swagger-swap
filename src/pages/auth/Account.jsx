import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ErrorBox, Loader, PageHead } from '../../components/ui.jsx'
import { useAuth, useI18n } from '../../context.jsx'

export default function Account() {
  const { t } = useI18n()
  const { user, checking, logout } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  if (checking) return <div className="section container"><Loader /></div>
  if (!user) return <Navigate to="/login" replace />

  async function onLogout() {
    try {
      await logout()
      navigate('/')
    } catch (err) {
      setError(err)
    }
  }

  return (
    <>
      <PageHead title={t('auth.accountTitle')} />
      <section className="section container narrow-sm">
        <div className="panel">
          <div className="avatar">{(user.name || user.email || '?').slice(0, 1).toUpperCase()}</div>
          <h2>{t('auth.hello', { name: user.name })}</h2>
          <p className="muted">{user.email}</p>
          <p>{t('auth.accountText')}</p>
          <ErrorBox error={error} />
          <div className="btn-row">
            <Link to="/contact" className="btn btn-primary">
              {t('auth.newEnquiry')}
            </Link>
            <button className="btn btn-ghost" onClick={onLogout}>
              {t('auth.logout')}
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
