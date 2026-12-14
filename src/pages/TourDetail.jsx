import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox, Loader, PhotoCredit, TourCard } from '../components/ui.jsx'
import { useCatalog, useFields, useI18n } from '../context.jsx'
import NotFound from './NotFound.jsx'

export default function TourDetail() {
  const { id } = useParams()
  const { t } = useI18n()
  const fields = useFields()
  const { catalog, loading, error, reload } = useCatalog()
  const tour = catalog?.tours.find((x) => x.id === id)
  const f = fields(tour)

  useEffect(() => {
    if (f.title) document.title = `${f.title} · TravelHorizon`
  }, [f.title])

  if (loading) return <div className="container section"><Loader /></div>
  if (error) return <div className="container section"><ErrorBox error={error} onRetry={reload} /></div>
  if (!tour) return <NotFound text={t('item.notFound')} />

  const others = catalog.tours.filter((x) => x.id !== id).slice(0, 3)

  return (
    <>
      <section className="detail-hero" style={{ backgroundImage: `url("${tour.image?.url}")` }}>
        <div className="hero-overlay" />
        <div className="container detail-hero-content">
          <Link to="/tours" className="back-link">{t('item.back')}</Link>
          <p className="kicker kicker-light">{f.label}</p>
          <h1>{f.title}</h1>
          <p className="hero-text">{f.location}</p>
        </div>
      </section>

      <section className="section container detail">
        <div className="detail-main">
          <p className="lead">{f.description}</p>
          <h2>{t('item.includes')}</h2>
          <p>{f.includes}</p>
          <div className="tags">
            {tour.tags?.map((tag) => (
              <Link key={tag} to={`/tours?tag=${tag}`} className={`tag tag-${tag}`}>
                {t(`tag.${tag}`)}
              </Link>
            ))}
          </div>
          <PhotoCredit image={tour.image} />
        </div>

        <aside className="detail-side">
          <dl className="facts">
            <dt>{t('item.price')}</dt>
            <dd className="price-big">{f.price}</dd>
            <dt>{t('item.location')}</dt>
            <dd>{f.location}</dd>
            <dt>{t('item.activity')}</dt>
            <dd>{f.activity}</dd>
            <dt>{t('item.season')}</dt>
            <dd>{f.season}</dd>
          </dl>
          <Link to={`/contact?tour=${tour.id}`} className="btn btn-primary btn-block">
            {t('item.book')}
          </Link>
        </aside>
      </section>

      {others.length > 0 && (
        <section className="section container">
          <h2>{t('item.other')}</h2>
          <div className="grid">
            {others.map((x) => (
              <TourCard key={x.id} tour={x} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
