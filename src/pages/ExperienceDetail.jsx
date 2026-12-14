import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox, ExperienceCard, Loader, PhotoCredit } from '../components/ui.jsx'
import { useCatalog, useFields, useI18n } from '../context.jsx'
import NotFound from './NotFound.jsx'

export default function ExperienceDetail() {
  const { id } = useParams()
  const { t } = useI18n()
  const fields = useFields()
  const { catalog, loading, error, reload } = useCatalog()
  const exp = catalog?.experiences.find((x) => x.id === id)
  const f = fields(exp)

  useEffect(() => {
    if (f.title) document.title = `${f.title} · TravelHorizon`
  }, [f.title])

  if (loading) return <div className="container section"><Loader /></div>
  if (error) return <div className="container section"><ErrorBox error={error} onRetry={reload} /></div>
  if (!exp) return <NotFound text={t('item.notFound')} />

  const others = catalog.experiences.filter((x) => x.id !== id).slice(0, 4)

  return (
    <>
      <section className="detail-hero" style={{ backgroundImage: `url("${exp.image?.url}")` }}>
        <div className="hero-overlay" />
        <div className="container detail-hero-content">
          <Link to="/experiences" className="back-link">{t('item.back')}</Link>
          <p className="kicker kicker-light">{f.kicker}</p>
          <h1>{f.title}</h1>
          <p className="hero-text">{f.location}</p>
        </div>
      </section>

      <section className="section container detail">
        <div className="detail-main">
          <p className="lead">{f.copy}</p>
          <h2>{t('item.includes')}</h2>
          <p>{f.includes}</p>
          <PhotoCredit image={exp.image} />
        </div>

        <aside className="detail-side">
          <dl className="facts">
            <dt>{t('item.price')}</dt>
            <dd className="price-big">{f.price}</dd>
            <dt>{t('item.location')}</dt>
            <dd>{f.location}</dd>
            <dt>{t('contact.interest')}</dt>
            <dd>{t(`interest.${exp.topic}`)}</dd>
          </dl>
          <Link to={`/contact?interest=${exp.topic}`} className="btn btn-primary btn-block">
            {t('item.book')}
          </Link>
          {exp.listingUrl && (
            <a href={exp.listingUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-block">
              {t('item.listing')} ↗
            </a>
          )}
        </aside>
      </section>

      {others.length > 0 && (
        <section className="section container">
          <h2>{t('item.other')}</h2>
          <div className="grid grid-4">
            {others.map((x) => (
              <ExperienceCard key={x.id} exp={x} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
