export function formatValue(value, lang, options = {}) {
  return Number.isFinite(value) ? new Intl.NumberFormat(lang, options).format(value) : '—'
}

export function formatPeriod(rows, lang) {
  const dates = rows.map(row => row.full_date?.slice(0, 10)).filter(Boolean).sort()
  if (!dates.length) return null
  const format = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' })
  const start = new Date(dates[0])
  const end = new Date(dates.at(-1))
  return +start === +end ? format.format(start) : format.formatRange(start, end)
}
