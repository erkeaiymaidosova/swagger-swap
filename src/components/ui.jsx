import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFields, useI18n } from '../context.jsx'

export function Loader() {
  const { t } = useI18n()
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(id)
  }, [])
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{slow ? t('common.wakeup') : t('common.loading')}</span>
    </div>
  )
}

export function ErrorBox({ error, onRetry }) {
  const { t, errorText } = useI18n()
  if (!error) return null
  return (
    <div className="alert alert-error" role="alert">
      <span>{errorText(error)}</span>
      {onRetry && (
        <button className="btn btn-small btn-ghost" onClick={onRetry}>
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}

export function Success({ children }) {
  return (
    <div className="alert alert-success" role="status">
      {children}
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

export function TourCard({ tour }) {
  const { t } = useI18n()
  const f = useFields()(tour)
  return (
    <article className="card">
      <Link to={`/tours/${tour.id}`} className="card-img">
        <img src={tour.image?.url} alt={f.alt} loading="lazy" />
        <span className="card-price">{f.price}</span>
      </Link>
      <div className="card-body">
        <p className="kicker">{f.label}</p>
        <h3>
          <Link to={`/tours/${tour.id}`}>{f.title}</Link>
        </h3>
        <p className="muted small">{f.location}</p>
        <p className="card-text">{f.description}</p>
        <div className="tags">
          {tour.tags?.map((tag) => (
            <span key={tag} className={`tag tag-${tag}`}>
              {t(`tag.${tag}`)}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

export function ExperienceCard({ exp }) {
  const f = useFields()(exp)
  return (
    <article className="card card-exp">
      <Link to={`/experiences/${exp.id}`} className="card-img">
        <img src={exp.image?.url} alt={f.alt} loading="lazy" />
        <span className="card-price">{f.price}</span>
      </Link>
      <div className="card-body">
        <p className="kicker">{f.kicker}</p>
        <h3>
          <Link to={`/experiences/${exp.id}`}>{f.title}</Link>
        </h3>
        <p className="muted small">{f.location}</p>
        <p className="card-text">{f.copy}</p>
      </div>
    </article>
  )
}

export function PhotoCredit({ image }) {
  const { t } = useI18n()
  if (!image) return null
  return (
    <p className="credit">
      {t('item.photo')}:{' '}
      <a href={image.sourceUrl} target="_blank" rel="noreferrer">
        {image.credit}
      </a>{' '}
      ·{' '}
      <a href={image.licenseUrl} target="_blank" rel="noreferrer">
        {image.license}
      </a>
    </p>
  )
}

export function PageHead({ title, subtitle }) {
  useEffect(() => {
    document.title = title ? `${title} · TravelHorizon` : 'TravelHorizon'
  }, [title])
  return (
    <header className="page-head">
      <div className="container">
        <h1>{title}</h1>
        {subtitle && <p className="lead">{subtitle}</p>}
      </div>
    </header>
  )
}
