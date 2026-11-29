import { useState } from 'react'
import { useLang } from '../../context/LanguageContext'
import { formatValue } from '../../lib/observations'

export default function ChartFrame({ title, headers, rows, children, className = '' }) {
  const { t, lang } = useLang()
  const [expanded, setExpanded] = useState(false)
  return <div className="chart-frame">
    <div className={`chart-time ${className}`}>{children}</div>
    {rows?.length > 0 && <details className="method" onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary>{t('overview.readValues')}</summary>
      {expanded && <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="data-table">
          <caption className="sr-only">{title}</caption>
          <thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, column) => {
            const text = value == null ? t('data.unavailable') : typeof value === 'number' ? formatValue(value, lang, { maximumFractionDigits: 3 }) : value
            return column === 0 ? <th scope="row" key={column}>{text}</th> : <td key={column}>{text}</td>
          })}</tr>)}</tbody>
        </table>
      </div>}
    </details>}
  </div>
}
