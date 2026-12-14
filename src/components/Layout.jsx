import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LANGS } from '../api.js'
import { useAuth, useI18n } from '../context.jsx'

function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l}
          className={l === lang ? 'active' : ''}
          onClick={() => setLang(l)}
          aria-pressed={l === lang}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { t } = useI18n()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            <img src="/favicon.svg" alt="" width="32" height="32" />
            <span>{t('site.title')}</span>
          </Link>

          <button className="menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {t('nav.menu')}
          </button>

          <nav className={`nav ${open ? 'open' : ''}`}>
            <NavLink to="/" end>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/tours">{t('nav.tours')}</NavLink>
            <NavLink to="/experiences">{t('nav.experiences')}</NavLink>
            <NavLink to="/contact">{t('nav.contact')}</NavLink>
            {user ? (
              <NavLink to="/account" className="nav-user">
                {user.name || t('nav.account')}
              </NavLink>
            ) : (
              <NavLink to="/login">{t('nav.login')}</NavLink>
            )}
            <LangSwitch />
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>{t('site.title')}</strong>
            <p className="muted small">{t('site.tagline')}</p>
          </div>
          <div className="small muted">
            <p>{t('footer.text')}</p>
            <p>{t('footer.photos')}</p>
          </div>
          <div className="small">
            <Link to="/admin">{t('nav.admin')}</Link>
          </div>
        </div>
      </footer>
    </>
  )
}
