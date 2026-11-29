import { useLang } from '../context/LanguageContext'
import { pollutantLabels } from '../lib/theme'
import { formatValue } from '../lib/observations'

export default function PollutantTable({ averages }) {
  const { t, lang } = useLang()
  return <div className="table-scroll" tabIndex={0} role="region" aria-label={t('table.pollutant')}>
    <table className="data-table">
      <thead><tr><th scope="col">{t('table.pollutant')}</th><th scope="col">{t('table.avg')}</th><th scope="col">{t('table.unit')}</th></tr></thead>
      <tbody>{Object.entries(pollutantLabels).map(([key, label]) => <tr key={key}>
        <th scope="row">{label}</th>
        <td>{averages?.[key] == null ? t('data.unavailable') : formatValue(averages[key], lang, { maximumFractionDigits: 3 })}</td>
        <td>µg/m³</td>
      </tr>)}</tbody>
    </table>
  </div>
}
