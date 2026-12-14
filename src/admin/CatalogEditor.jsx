import { useEffect, useState } from 'react'
import { admin, EXPERIENCE_TOPICS, LANGS, TOUR_TAGS } from '../api.js'
import { ErrorBox, Success } from '../components/ui.jsx'
import { useCatalog, useI18n } from '../context.jsx'
import {
  EXP_FIELDS,
  FIELD_LABELS,
  IMAGE_FIELDS,
  LONG_FIELDS,
  newExperience,
  newTour,
  TOUR_FIELDS,
  validateCatalog,
} from './catalogUtils.js'

const clone = (x) => structuredClone(x)

export default function CatalogEditor() {
  const { t } = useI18n()
  const { catalog, reload } = useCatalog()
  const [draft, setDraft] = useState(null)
  const [sel, setSel] = useState({ kind: 'tours', index: 0 })
  const [lang, setLang] = useState('ru')
  const [status, setStatus] = useState({ busy: false, error: null, ok: '', problems: [] })
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (catalog && !dirty) setDraft(clone(catalog))
  }, [catalog, dirty])

  if (!draft) return null

  const list = draft[sel.kind]
  const item = list[sel.index]
  const isTour = sel.kind === 'tours'
  const fieldNames = isTour ? TOUR_FIELDS : EXP_FIELDS

  const mutate = (fn) => {
    setDraft((d) => {
      const next = clone(d)
      fn(next[sel.kind][sel.index], next)
      return next
    })
    setDirty(true)
    setStatus((s) => ({ ...s, ok: '' }))
  }

  const titleOf = (it) => it.fields?.ru?.title || it.fields?.en?.title || it.id || '(без названия)'

  function add(kind) {
    const base = kind === 'tours' ? 'new-tour' : 'new-experience'
    let id = base
    for (let n = 2; draft[kind].some((x) => x.id === id); n++) id = `${base}-${n}`
    setDraft((d) => {
      const next = clone(d)
      next[kind].push(kind === 'tours' ? newTour(id) : newExperience(id))
      return next
    })
    setSel({ kind, index: draft[kind].length })
    setDirty(true)
  }

  function remove() {
    if (!item || !confirm(`Удалить «${titleOf(item)}» из черновика?`)) return
    setDraft((d) => {
      const next = clone(d)
      next[sel.kind].splice(sel.index, 1)
      return next
    })
    setSel((s) => ({ ...s, index: Math.max(0, s.index - 1) }))
    setDirty(true)
  }

  function move(dir) {
    const to = sel.index + dir
    if (to < 0 || to >= list.length) return
    setDraft((d) => {
      const next = clone(d)
      const arr = next[sel.kind]
      ;[arr[sel.index], arr[to]] = [arr[to], arr[sel.index]]
      return next
    })
    setSel((s) => ({ ...s, index: to }))
    setDirty(true)
  }

  function copyFromLang(from) {
    mutate((it) => {
      for (const n of fieldNames) if (!it.fields[lang][n]) it.fields[lang][n] = it.fields[from][n]
    })
  }

  async function save() {
    const problems = validateCatalog(draft)
    if (problems.length) {
      setStatus({ busy: false, error: null, ok: '', problems })
      return
    }
    if (!confirm('Сохранить каталог? Он полностью заменит текущий каталог на сайте.')) return
    setStatus({ busy: true, error: null, ok: '', problems: [] })
    try {
      await admin.saveCatalog(draft)
      setDirty(false)
      reload()
      setStatus({ busy: false, error: null, ok: 'Каталог сохранён.', problems: [] })
    } catch (error) {
      setStatus({ busy: false, error, ok: '', problems: [] })
    }
  }

  function discard() {
    if (dirty && !confirm('Отменить все несохранённые изменения?')) return
    setDirty(false)
    setDraft(clone(catalog))
    setSel({ kind: 'tours', index: 0 })
    setStatus({ busy: false, error: null, ok: '', problems: [] })
  }

  async function clearAll() {
    const answer = prompt('Это удалит ВЕСЬ каталог на сервере. Для подтверждения введите: УДАЛИТЬ')
    if (answer !== 'УДАЛИТЬ') return
    setStatus({ busy: true, error: null, ok: '', problems: [] })
    try {
      await admin.clearCatalog()
      setDirty(false)
      reload()
      setStatus({ busy: false, error: null, ok: 'Каталог очищен.', problems: [] })
    } catch (error) {
      setStatus({ busy: false, error, ok: '', problems: [] })
    }
  }

  return (
    <div className="editor">
      <aside className="editor-list">
        {['tours', 'experiences'].map((kind) => (
          <div key={kind} className="editor-group">
            <div className="editor-group-head">
              <strong>{kind === 'tours' ? t('nav.tours') : t('nav.experiences')}</strong>
              <button className="btn btn-small btn-ghost" onClick={() => add(kind)}>
                + Добавить
              </button>
            </div>
            <ul>
              {draft[kind].map((it, i) => (
                <li key={kind + i}>
                  <button
                    className={sel.kind === kind && sel.index === i ? 'active' : ''}
                    onClick={() => setSel({ kind, index: i })}
                  >
                    <span>{titleOf(it)}</span>
                    <code>{it.id}</code>
                  </button>
                </li>
              ))}
              {draft[kind].length === 0 && <li className="muted small">пусто</li>}
            </ul>
          </div>
        ))}
      </aside>

      <div className="editor-main">
        <div className="editor-actions">
          <span className={`badge ${dirty ? 'badge-warn' : ''}`}>{dirty ? 'Есть несохранённые изменения' : 'Сохранено'}</span>
          <button className="btn btn-primary btn-small" onClick={save} disabled={status.busy || !dirty}>
            {status.busy ? 'Сохранение…' : 'Сохранить на сервер'}
          </button>
          <button className="btn btn-ghost btn-small" onClick={discard} disabled={status.busy}>
            Отменить изменения
          </button>
          <button className="btn btn-danger btn-small" onClick={clearAll} disabled={status.busy}>
            Очистить каталог
          </button>
        </div>

        {status.ok && <Success>{status.ok}</Success>}
        <ErrorBox error={status.error} />
        {status.problems.length > 0 && (
          <div className="alert alert-error">
            <div>
              <strong>Исправьте ошибки перед сохранением:</strong>
              <ul>
                {status.problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {!item ? (
          <p className="muted">Выберите элемент слева или добавьте новый.</p>
        ) : (
          <div className="panel form">
            <div className="row">
              <label className="field">
                <span className="field-label">id (a-z, 0-9, -)</span>
                <input className="input" value={item.id} onChange={(e) => mutate((it) => (it.id = e.target.value.toLowerCase()))} />
              </label>
              {isTour ? (
                <div className="field">
                  <span className="field-label">Теги</span>
                  <div className="checks">
                    {TOUR_TAGS.map((tag) => (
                      <label key={tag}>
                        <input
                          type="checkbox"
                          checked={item.tags.includes(tag)}
                          onChange={(e) =>
                            mutate((it) => {
                              it.tags = e.target.checked ? [...it.tags, tag] : it.tags.filter((x) => x !== tag)
                            })
                          }
                        />{' '}
                        {t(`tag.${tag}`)}
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <label className="field">
                  <span className="field-label">Тема</span>
                  <select className="input" value={item.topic} onChange={(e) => mutate((it) => (it.topic = e.target.value))}>
                    {EXPERIENCE_TOPICS.map((x) => (
                      <option key={x} value={x}>
                        {x} — {t(`interest.${x}`)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {!isTour && (
              <label className="field">
                <span className="field-label">Ссылка оператора (https или пусто)</span>
                <input className="input" value={item.listingUrl} onChange={(e) => mutate((it) => (it.listingUrl = e.target.value))} />
              </label>
            )}

            <fieldset className="fieldset">
              <legend>Фото</legend>
              <div className="image-row">
                {item.image.url && <img src={item.image.url} alt="" className="thumb" />}
                <div className="image-fields">
                  {IMAGE_FIELDS.map((n) => (
                    <label className="field" key={n}>
                      <span className="field-label">{FIELD_LABELS[n]}</span>
                      <input className="input" value={item.image[n]} onChange={(e) => mutate((it) => (it.image[n] = e.target.value))} />
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend>Тексты</legend>
              <div className="tabs tabs-small">
                {LANGS.map((l) => (
                  <button key={l} className={`tab ${lang === l ? 'active' : ''}`} onClick={() => setLang(l)}>
                    {l.toUpperCase()}
                  </button>
                ))}
                <span className="spacer" />
                {LANGS.filter((l) => l !== lang).map((l) => (
                  <button key={l} className="btn btn-small btn-ghost" onClick={() => copyFromLang(l)} title="Заполнить пустые поля">
                    Заполнить пустые из {l.toUpperCase()}
                  </button>
                ))}
              </div>
              {fieldNames.map((n) => (
                <label className="field" key={lang + n}>
                  <span className="field-label">{FIELD_LABELS[n]}</span>
                  {LONG_FIELDS.includes(n) ? (
                    <textarea className="input" rows={3} value={item.fields[lang][n]} onChange={(e) => mutate((it) => (it.fields[lang][n] = e.target.value))} />
                  ) : (
                    <input className="input" value={item.fields[lang][n]} onChange={(e) => mutate((it) => (it.fields[lang][n] = e.target.value))} />
                  )}
                </label>
              ))}
            </fieldset>

            <div className="btn-row">
              <button className="btn btn-ghost btn-small" onClick={() => move(-1)} disabled={sel.index === 0}>
                ↑ Выше
              </button>
              <button className="btn btn-ghost btn-small" onClick={() => move(1)} disabled={sel.index === list.length - 1}>
                ↓ Ниже
              </button>
              <span className="spacer" />
              <button className="btn btn-danger btn-small" onClick={remove}>
                Удалить элемент
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
