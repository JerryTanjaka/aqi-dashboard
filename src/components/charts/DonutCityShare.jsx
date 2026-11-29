import { Doughnut } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LanguageContext'
import { chartOptions, cityColor, cssVar } from '../../lib/theme'
import { formatValue } from '../../lib/observations'

export default function DonutCityShare({ cities }) {
  const { lang, t } = useLang()
  const { theme } = useTheme()
  const rows = cities.filter(row => row.nb_mesures > 0)
  const total = rows.reduce((sum, row) => sum + row.nb_mesures, 0)
  if (!total) return <p className="status-box">{t('data.empty')}</p>
  const data = { labels: rows.map(row => row.city_name), datasets: [{
    data: rows.map(row => row.nb_mesures),
    backgroundColor: rows.map(row => cityColor(row.city_name, theme)),
    borderColor: cssVar('--panel'), borderWidth: 3, hoverOffset: 2,
  }] }
  return <div className="donut-composition">
    <div className="donut-chart">
      <Doughnut role="img" aria-label={t('home.sourceSubtitle')} data={data} options={{ ...chartOptions(lang), cutout: '74%' }} />
      <div aria-hidden="true" className="donut-total"><strong>{formatValue(total, lang)}</strong><span>{t('table.measurements')}</span></div>
    </div>
    <ul className="donut-details">
      {rows.map(row => <li key={row.city_name}><i style={{ background: cityColor(row.city_name, theme) }} /><span>{row.city_name}</span><strong>{formatValue(row.nb_mesures / total, lang, { style: 'percent', maximumFractionDigits: 1 })}</strong></li>)}
    </ul>
  </div>
}
