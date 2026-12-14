import { useEffect, useState } from 'react'
import { admin, getCatalog } from '../api.js'
import { ErrorBox, Success } from '../components/ui.jsx'
import { useCatalog } from '../context.jsx'
import { validateCatalog } from './catalogUtils.js'

// Режим для продвинутых: правка каталога целиком как JSON, а также экспорт и импорт файлом.
export default function JsonEditor() {
  const { reload } = useCatalog()
  const [text, setText] = useState('')
  const [status, setStatus] = useState({ busy: false, error: null, ok: '', problems: [] })

  const load = () =>
    getCatalog()
      .then((c) => setText(JSON.stringify(c, null, 2)))
      .catch((error) => setStatus({ busy: false, error, ok: '', problems: [] }))

  useEffect(() => {
    load()
  }, [])

  function parse() {
    try {
      return JSON.parse(text)
    } catch (e) {
      setStatus({ busy: false, error: null, ok: '', problems: ['Некорректный JSON: ' + e.message] })
      return null
    }
  }

  function check() {
    const data = parse()
    if (!data) return null
    const problems = validateCatalog(data)
    setStatus({ busy: false, error: null, ok: problems.length ? '' : 'JSON корректен.', problems })
    return problems.length ? null : data
  }

  async function save() {
    const data = check()
    if (!data || !confirm('Заменить каталог на сервере этим JSON?')) return
    setStatus({ busy: true, error: null, ok: '', problems: [] })
    try {
      await admin.saveCatalog(data)
      reload()
      setStatus({ busy: false, error: null, ok: 'Каталог сохранён.', problems: [] })
    } catch (error) {
      setStatus({ busy: false, error, ok: '', problems: [] })
    }
  }

  function download() {
    const blob = new Blob([text], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `catalog-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function upload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    file.text().then((s) => {
      setText(s)
      setStatus({ busy: false, error: null, ok: `Загружен файл ${file.name}. Проверьте и сохраните.`, problems: [] })
    })
    e.target.value = ''
  }

  return (
    <div>
      <div className="editor-actions">
        <button className="btn btn-ghost btn-small" onClick={check}>Проверить</button>
        <button className="btn btn-primary btn-small" onClick={save} disabled={status.busy}>Сохранить на сервер</button>
        <button className="btn btn-ghost btn-small" onClick={load}>Загрузить с сервера</button>
        <button className="btn btn-ghost btn-small" onClick={download}>Скачать .json (бэкап)</button>
        <label className="btn btn-ghost btn-small">
          Открыть файл…
          <input type="file" accept="application/json,.json" hidden onChange={upload} />
        </label>
      </div>
      {status.ok && <Success>{status.ok}</Success>}
      <ErrorBox error={status.error} />
      {status.problems.length > 0 && (
        <div className="alert alert-error">
          <ul>
            {status.problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      <textarea className="input code" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} rows={28} />
    </div>
  )
}
