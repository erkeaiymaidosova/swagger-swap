import { ErrorBox, ExperienceCard, Loader, PageHead } from '../components/ui.jsx'
import { useCatalog, useI18n } from '../context.jsx'

export default function Experiences() {
  const { t } = useI18n()
  const { catalog, loading, error, reload } = useCatalog()

  return (
    <>
      <PageHead title={t('exp.title')} subtitle={t('exp.subtitle')} />
      <section className="section container">
        {loading && <Loader />}
        <ErrorBox error={error} onRetry={reload} />
        {catalog && catalog.experiences.length === 0 && <p className="empty">{t('tours.empty')}</p>}
        <div className="grid">
          {catalog?.experiences.map((exp) => (
            <ExperienceCard key={exp.id} exp={exp} />
          ))}
        </div>
      </section>
    </>
  )
}
