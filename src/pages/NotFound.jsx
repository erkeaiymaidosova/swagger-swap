import { Link } from 'react-router-dom'
import { useI18n } from '../context.jsx'

export default function NotFound({ text }) {
  const { t } = useI18n()
  return (
    <section className="section container center">
      <p className="big-404">404</p>
      <h1>{text || t('common.notFound')}</h1>
      <Link to="/" className="btn btn-primary">
        {t('common.toHome')}
      </Link>
    </section>
  )
}
