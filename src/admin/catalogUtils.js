import { EXPERIENCE_TOPICS, LANGS, TOUR_TAGS } from '../api.js'

export const TOUR_FIELDS = ['title', 'label', 'location', 'price', 'activity', 'season', 'description', 'includes', 'alt']
export const EXP_FIELDS = ['title', 'kicker', 'location', 'price', 'copy', 'includes', 'alt']
export const LONG_FIELDS = ['description', 'includes', 'copy']
export const IMAGE_FIELDS = ['url', 'credit', 'license', 'sourceUrl', 'licenseUrl']

export const FIELD_LABELS = {
  title: 'Название',
  label: 'Подпись (label)',
  kicker: 'Надзаголовок (kicker)',
  location: 'Место и длительность',
  price: 'Цена',
  activity: 'Активность',
  season: 'Сезон',
  description: 'Описание',
  copy: 'Описание (copy)',
  includes: 'Что входит',
  alt: 'Alt-текст фото',
  url: 'URL фото (только Wikimedia)',
  credit: 'Автор фото',
  license: 'Лицензия',
  sourceUrl: 'Страница фото',
  licenseUrl: 'Ссылка на лицензию',
}

const emptyFields = (names) =>
  Object.fromEntries(LANGS.map((l) => [l, Object.fromEntries(names.map((n) => [n, '']))]))

const emptyImage = () => Object.fromEntries(IMAGE_FIELDS.map((n) => [n, '']))

export function newTour(id) {
  return { id, fields: emptyFields(TOUR_FIELDS), image: emptyImage(), tags: ['trekking'] }
}

export function newExperience(id) {
  return { id, fields: emptyFields(EXP_FIELDS), image: emptyImage(), topic: 'horse', listingUrl: '' }
}

const isHttps = (s) => {
  try {
    return new URL(s).protocol === 'https:'
  } catch {
    return false
  }
}

/** Проверка каталога по правилам из сваггера, до отправки на сервер. */
export function validateCatalog(catalog) {
  const errors = []
  if (!catalog || !Array.isArray(catalog.tours) || !Array.isArray(catalog.experiences)) {
    return ['Каталог должен иметь вид { "tours": [...], "experiences": [...] }']
  }
  if (catalog.tours.length > 50) errors.push('Туров не может быть больше 50')
  if (catalog.experiences.length > 50) errors.push('Впечатлений не может быть больше 50')

  const check = (item, kind, names) => {
    const where = `${kind} «${item.id || '?'}»`
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(item.id || ''))
      errors.push(`${where}: id может содержать только a-z, 0-9 и «-» (до 40 символов)`)
    for (const l of LANGS) {
      const f = item.fields?.[l]
      if (!f) {
        errors.push(`${where}: нет полей для языка ${l}`)
        continue
      }
      for (const n of names) if (typeof f[n] !== 'string') errors.push(`${where} [${l}]: нет поля ${n}`)
      if (!f.title?.trim()) errors.push(`${where} [${l}]: пустое название`)
      if (!f.alt?.trim()) errors.push(`${where} [${l}]: пустой alt-текст`)
    }
    const img = item.image || {}
    let host = ''
    try {
      host = new URL(img.url).hostname
    } catch {
      /* пусто */
    }
    if (!isHttps(img.url) || !['thumb.wikimedia.org', 'upload.wikimedia.org'].includes(host))
      errors.push(`${where}: фото должно быть https-ссылкой с thumb.wikimedia.org или upload.wikimedia.org`)
    if (!isHttps(img.sourceUrl)) errors.push(`${where}: «Страница фото» должна быть https-ссылкой`)
    if (!isHttps(img.licenseUrl)) errors.push(`${where}: «Ссылка на лицензию» должна быть https-ссылкой`)
    if ((img.credit || '').length > 160 || (img.license || '').length > 160)
      errors.push(`${where}: автор и лицензия фото не длиннее 160 символов`)
  }

  const ids = new Set()
  for (const tour of catalog.tours) {
    check(tour, 'Тур', TOUR_FIELDS)
    if (!Array.isArray(tour.tags) || tour.tags.length === 0) errors.push(`Тур «${tour.id}»: выберите хотя бы один тег`)
    else if (tour.tags.some((x) => !TOUR_TAGS.includes(x))) errors.push(`Тур «${tour.id}»: недопустимый тег`)
    if (ids.has('t:' + tour.id)) errors.push(`Тур «${tour.id}»: повторяющийся id`)
    ids.add('t:' + tour.id)
  }
  for (const exp of catalog.experiences) {
    check(exp, 'Впечатление', EXP_FIELDS)
    if (!EXPERIENCE_TOPICS.includes(exp.topic)) errors.push(`Впечатление «${exp.id}»: недопустимая тема`)
    if (exp.listingUrl && !isHttps(exp.listingUrl))
      errors.push(`Впечатление «${exp.id}»: ссылка оператора должна быть https или пустой`)
    if (ids.has('e:' + exp.id)) errors.push(`Впечатление «${exp.id}»: повторяющийся id`)
    ids.add('e:' + exp.id)
  }
  return errors
}
