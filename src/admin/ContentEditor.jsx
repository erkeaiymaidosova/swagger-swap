import { useEffect, useState } from 'react'
import { admin, getContent, LANGS } from '../api.js'
import { ErrorBox, Loader, Success } from '../components/ui.jsx'
import { useI18n } from '../context.jsx'
import { dictionary } from '../i18n/dictionary.js'

// Редактор GET/PUT /api/admin/content: ключ → текст для каждого языка.
// Ключи совпадают с ключами словаря фронта (src/i18n/dictionary.js),
// так что тексты с сервера сразу заменяют тексты по умолчанию.
export default function ContentEditor() {
  const { setRemote } = useI18n()
  const [rows, setRows] = useState(null) // [{ key, ru, en, ky }]
  const [filter, setFilter] = useState('')
  const [status, setStatus] = useState({ busy: false, error: null, ok: '' })
  const [dirty, setDirty] = useState(false)

  function load() {
    setRows(null)
    getContent()
      .then((content) => {
        const keys = new Set(LANGS.flatMap((l) => Object.keys(content?.[l] || {})))
        setRows([...keys].sort().map((key) => ({ key, ...Object.fromEntries(LANGS.map((l) => [l, content?.[l]?.[key] ?? ''])) })))
        setDirty(false)
      })
      .catch((error) => {
        setRows([])
        setStatus({ busy: false, error, ok: '' })
      })
  }

  useEffect(load, [])

  if (!rows) return <Loader />

  const update = (i, field, value) => {
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [field]: value } : row)))
    setDirty(true)
  }

  const addRow = (key = '') => {
    if (key && rows.some((r) => r.key === key)) return
    setRows((r) => [
      ...r,
      { key, ...Object.fromEntries(LANGS.map((l) => [l, key ? dictionary[l]?.[key] || '' : ''])) },
    ])
    setDirty(true)
  }

  const removeRow = (i) => {
    setRows((r) => r.filter((_, j) => j !== i))
    setDirty(true)
  }

  function toContent() {
    const content = Object.fromEntries(LANGS.map((l) => [l, {}]))
    for (const row of rows) {
      const key = row.key.trim()
      if (!key) continue
      for (const l of LANGS) if (row[l] !== '') content[l][key] = row[l]
    }
    return content
  }

  async function save() {
    const tooLong = rows.find((r) => LANGS.some((l) => r[l].length > 2000))
    if (tooLong) {
      setStatus({ busy: false, error: new Error(`«${tooLong.key}»: текст длиннее 2000 символов`), ok: '' })
      return
    }
    if (!confirm('Сохранить тексты? Они полностью заменят тексты на сервере.')) return
    setStatus({ busy: true, error: null, ok: '' })
    try {
      const content = toContent()
      await admin.saveContent(content)
      setRemote(content)
      setDirty(false)
      setStatus({ busy: false, error: null, ok: 'Тексты сохранены.' })
    } catch (error) {
      setStatus({ busy: false, error, ok: '' })
    }
  }

  async function clearAll() {
    if (prompt('Удалить ВСЕ тексты на сервере? Введите: УДАЛИТЬ') !== 'УДАЛИТЬ') return
    setStatus({ busy: true, error: null, ok: '' })
    try {
      await admin.clearContent()
      setRemote({})
      setStatus({ busy: false, error: null, ok: 'Тексты очищены.' })
      load()
    } catch (error) {
      setStatus({ busy: false, error, ok: '' })
    }
  }

  const unusedKeys = Object.keys(dictionary.ru).filter((k) => !rows.some((r) => r.key === k))
  const q = filter.toLowerCase()

  return (
    <div>
      <div className="editor-actions">
        <span className={`badge ${dirty ? 'badge-warn' : ''}`}>{dirty ? 'Есть несохранённые изменения' : 'Сохранено'}</span>
        <button className="btn btn-primary btn-small" onClick={save} disabled={status.busy || !dirty}>
          Сохранить на сервер
        </button>
        <button className="btn btn-ghost btn-small" onClick={load} disabled={status.busy}>
          Перезагрузить
        </button>
        <button className="btn btn-danger btn-small" onClick={clearAll} disabled={status.busy}>
          Очистить тексты
        </button>
      </div>
      {status.ok && <Success>{status.ok}</Success>}
      <ErrorBox error={status.error} />

      <p className="muted small">
        Здесь можно переопределить любой текст интерфейса. Ключ — как в словаре сайта (например, <code>hero.title</code>).
        Пустое значение означает «использовать текст по умолчанию».
      </p>

      <div className="filters">
        <input className="input search" placeholder="Фильтр по ключу или тексту" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <select className="input" value="" onChange={(e) => e.target.value && addRow(e.target.value)}>
          <option value="">+ Добавить ключ из словаря…</option>
          {unusedKeys.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <button className="btn btn-ghost btn-small" onClick={() => addRow('')}>
          + Свой ключ
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="empty">На сервере пока нет текстов, сайт использует тексты по умолчанию.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ключ</th>
                {LANGS.map((l) => (
                  <th key={l}>{l.toUpperCase()}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) =>
                q && !Object.values(row).join(' ').toLowerCase().includes(q) ? null : (
                  <tr key={i}>
                    <td>
                      <input className="input" value={row.key} onChange={(e) => update(i, 'key', e.target.value)} />
                    </td>
                    {LANGS.map((l) => (
                      <td key={l}>
                        <textarea className="input" rows={2} value={row[l]} placeholder={dictionary[l]?.[row.key] || ''} onChange={(e) => update(i, l, e.target.value)} />
                      </td>
                    ))}
                    <td>
                      <button className="btn btn-small btn-ghost" onClick={() => removeRow(i)} title="Удалить">
                        ✕
                      </button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
