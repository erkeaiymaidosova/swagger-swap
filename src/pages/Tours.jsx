import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { TOUR_TAGS } from '../api.js'
import { ErrorBox, Loader, PageHead, TourCard } from '../components/ui.jsx'
import { useCatalog, useFields, useI18n } from '../context.jsx'

export default function Tours() {
  const { t } = useI18n()
  const fields = useFields()
  const { catalog, loading, error, reload } = useCatalog()
  const [params, setParams] = useSearchParams()
  const tag = params.get('tag') || 'all'
  const q = params.get('q') || ''

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const tours = useMemo(() => {
    const list = catalog?.tours || []
    const query = q.trim().toLowerCase()
    return list.filter((tour) => {
      if (tag !== 'all' && !tour.tags?.includes(tag)) return false
      if (!query) return true
      const f = fields(tour)
      return [f.title, f.location, f.label, f.description].join(' ').toLowerCase().includes(query)
    })
  }, [catalog, tag, q, fields])

  return (
    <>
      <PageHead title={t('tours.title')} subtitle={t('tours.subtitle')} />
      <section className="section container">
        <div className="filters">
          <div className="chips" role="group">
            {['all', ...TOUR_TAGS].map((tg) => (
              <button
                key={tg}
                className={`chip ${tag === tg ? 'active' : ''}`}
                onClick={() => update('tag', tg)}
                aria-pressed={tag === tg}
              >
                {t(`tag.${tg}`)}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="input search"
            placeholder={t('tours.search')}
            value={q}
            onChange={(e) => update('q', e.target.value)}
          />
        </div>

        {loading && <Loader />}
        <ErrorBox error={error} onRetry={reload} />
        {catalog && tours.length === 0 && <p className="empty">{t('tours.empty')}</p>}
        <div className="grid">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      </section>
    </>
  )
}
