import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBox, ExperienceCard, Loader, TourCard } from '../components/ui.jsx'
import { useCatalog, useI18n } from '../context.jsx'

export default function Home() {
  const { t } = useI18n()
  const { catalog, loading, error, reload } = useCatalog()

  useEffect(() => {
    document.title = `TravelHorizon · ${t('site.tagline')}`
  }, [t])

  const heroImg = catalog?.tours?.[1]?.image?.url || catalog?.tours?.[0]?.image?.url

  return (
    <>
      <section className="hero" style={heroImg ? { backgroundImage: `url("${heroImg}")` } : undefined}>
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="kicker kicker-light">{t('hero.kicker')}</p>
          <h1>{t('hero.title')}</h1>
          <p className="hero-text">{t('hero.text')}</p>
          <div className="hero-actions">
            <Link to="/tours" className="btn btn-primary">
              {t('hero.cta')}
            </Link>
            <Link to="/contact" className="btn btn-light">
              {t('hero.cta2')}
            </Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <h2>{t('home.toursTitle')}</h2>
            <p className="muted">{t('home.toursText')}</p>
          </div>
          <Link to="/tours" className="link-arrow">
            {t('home.all')} →
          </Link>
        </div>
        {loading && <Loader />}
        <ErrorBox error={error} onRetry={reload} />
        {catalog && (
          <div className="grid">
            {catalog.tours.slice(0, 3).map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        )}
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2>{t('home.whyTitle')}</h2>
          <div className="features">
            {[1, 2, 3].map((n) => (
              <div className="feature" key={n}>
                <span className="feature-num">0{n}</span>
                <h3>{t(`home.why${n}t`)}</h3>
                <p className="muted">{t(`home.why${n}`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {catalog?.experiences?.length > 0 && (
        <section className="section container">
          <div className="section-head">
            <div>
              <h2>{t('home.expTitle')}</h2>
              <p className="muted">{t('home.expText')}</p>
            </div>
            <Link to="/experiences" className="link-arrow">
              {t('home.all')} →
            </Link>
          </div>
          <div className="grid grid-4">
            {catalog.experiences.slice(0, 4).map((exp) => (
              <ExperienceCard key={exp.id} exp={exp} />
            ))}
          </div>
        </section>
      )}

      <section className="section container">
        <div className="cta-band">
          <div>
            <h2>{t('home.ctaTitle')}</h2>
            <p>{t('home.ctaText')}</p>
          </div>
          <Link to="/contact" className="btn btn-primary">
            {t('hero.cta2')}
          </Link>
        </div>
      </section>
    </>
  )
}
