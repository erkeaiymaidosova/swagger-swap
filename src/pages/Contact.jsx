import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { INTERESTS, sendContact } from '../api.js'
import { ErrorBox, Field, PageHead, Success } from '../components/ui.jsx'
import { useAuth, useCatalog, useFields, useI18n } from '../context.jsx'

export default function Contact() {
  const { t, lang } = useI18n()
  const fields = useFields()
  const { catalog } = useCatalog()
  const { user } = useAuth()
  const [params] = useSearchParams()

  const initial = () => ({
    name: '',
    email: '',
    tour: params.get('tour') || '',
    travelers: 2,
    interest: INTERESTS.includes(params.get('interest')) ? params.get('interest') : 'general',
    message: '',
  })
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState({ sending: false, error: null, sent: false })

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setStatus({ sending: true, error: null, sent: false })
    try {
      // Для вошедшего клиента бэкенд сам возьмёт имя и email из сессии
      const body = {
        name: user ? user.name : form.name.trim(),
        email: user ? user.email : form.email.trim(),
        travelers: Number(form.travelers),
        interest: form.interest,
        message: form.message.trim(),
        language: lang,
      }
      if (form.tour) body.tour = form.tour
      await sendContact(body)
      setStatus({ sending: false, error: null, sent: true })
    } catch (error) {
      setStatus({ sending: false, error, sent: false })
    }
  }

  return (
    <>
      <PageHead title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <section className="section container narrow">
        {status.sent ? (
          <div className="panel center">
            <Success>{t('contact.sent')}</Success>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setForm(initial())
                setStatus({ sending: false, error: null, sent: false })
              }}
            >
              {t('contact.again')}
            </button>
          </div>
        ) : (
          <form className="panel form" onSubmit={submit}>
            {user ? (
              <p className="muted small">
                {user.name} · {user.email}. {t('contact.asUser')}
              </p>
            ) : (
              <div className="row">
                <Field label={`${t('contact.name')} *`}>
                  <input className="input" required maxLength={100} value={form.name} onChange={set('name')} autoComplete="name" />
                </Field>
                <Field label={`${t('contact.email')} *`}>
                  <input className="input" type="email" required maxLength={254} value={form.email} onChange={set('email')} autoComplete="email" />
                </Field>
              </div>
            )}

            <div className="row">
              <Field label={t('contact.tour')}>
                <select className="input" value={form.tour} onChange={set('tour')}>
                  <option value="">{t('contact.noTour')}</option>
                  {catalog?.tours.map((tour) => (
                    <option key={tour.id} value={tour.id}>
                      {fields(tour).title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={`${t('contact.travelers')} *`}>
                <input className="input" type="number" min={1} max={20} required value={form.travelers} onChange={set('travelers')} />
              </Field>
            </div>

            <Field label={`${t('contact.interest')} *`}>
              <select className="input" value={form.interest} onChange={set('interest')}>
                {INTERESTS.map((i) => (
                  <option key={i} value={i}>
                    {t(`interest.${i}`)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t('contact.message')}>
              <textarea
                className="input"
                rows={5}
                maxLength={2000}
                placeholder={t('contact.messagePh')}
                value={form.message}
                onChange={set('message')}
              />
            </Field>

            <ErrorBox error={status.error} />
            <button className="btn btn-primary" disabled={status.sending}>
              {status.sending ? t('common.sending') : t('contact.send')}
            </button>
          </form>
        )}
      </section>
    </>
  )
}
