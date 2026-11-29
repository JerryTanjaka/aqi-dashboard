import { useState } from 'react'
import { useLang } from '../context/LanguageContext'
import { formatValue } from '../lib/observations'

export default function RecapTable({ missing }) {
  const { t, lang } = useLang()
  const [sort, setSort] = useState({ key: 'city_name', ascending: true })
  if (!missing.length) return <p className="text-muted">{t('data.empty')}</p>
  const columns = [['city_name','table.city'], ['nb_mesures','table.measurements'], ['missing_pct','table.missing'], ['nb_interpolated','kpi.interpolated']]
  const ordered = [...missing].sort((a, b) => {
    const x = a[sort.key]
    const y = b[sort.key]
    if (x == null || y == null) return Number(x == null) - Number(y == null)
    return (sort.ascending ? 1 : -1) * (typeof x === 'string' ? x.localeCompare(y, lang) : x - y)
  })
  return <div className="table-scroll" tabIndex={0} role="region" aria-label={t('overview.recap')}>
    <table className="data-table">
      <thead><tr>{columns.map(([key, title]) => <th scope="col" key={key} aria-sort={sort.key === key ? sort.ascending ? 'ascending' : 'descending' : undefined}>
        <button onClick={() => setSort({ key, ascending: sort.key !== key || !sort.ascending })}>{t(title)}{sort.key === key && <span aria-hidden="true">{sort.ascending ? ' ↑' : ' ↓'}</span>}</button>
      </th>)}</tr></thead>
      <tbody>{ordered.map(row => <tr key={row.city_name}>
        <th scope="row">{row.city_name}</th>
        <td>{row.nb_mesures == null ? t('data.unavailable') : formatValue(row.nb_mesures, lang)}</td>
        <td>{row.missing_pct == null ? t('data.unavailable') : formatValue(row.missing_pct / 100, lang, { style: 'percent', maximumFractionDigits: 2 })}</td>
        <td>{row.nb_interpolated == null ? t('data.unavailable') : formatValue(row.nb_interpolated, lang)}</td>
      </tr>)}</tbody>
    </table>
  </div>
}
