import { Bar } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LanguageContext'
import { chartAxis, chartOptions, cityColor } from '../../lib/theme'
import { formatValue } from '../../lib/observations'
import Icon from '../layout/Icon'
import ChartFrame from './ChartFrame'

export default function MissingChart({ missing }) {
  const { t, lang } = useLang()
  const { theme } = useTheme()
  const available = missing.filter(row => Number.isFinite(row.missing_pct))
  if (!missing.length) return <p className="status-box">{t('data.empty')}</p>
  if (!available.length) return <p className="status-box">{t('data.unavailable')}</p>
  if (available.every(row => row.missing_pct === 0)) return <div className="coverage-state">
    <Icon name="check" size={24} />
    <div><strong>{t('quality.noMissing')}</strong><p>{t(available.length === missing.length ? 'quality.noMissingDetail' : 'quality.partial')}</p></div>
  </div>
  const percent = value => formatValue(value / 100, lang, { style: 'percent', maximumFractionDigits: 2 })
  const options = chartOptions(lang)
  options.indexAxis = 'y'
  options.scales = { x: { ...chartAxis({ vertical: true, beginAtZero: true, title: '%' }), max: 100 }, y: chartAxis() }
  options.plugins.tooltip.callbacks = { label: item => percent(item.parsed.x) }
  const data = { labels: missing.map(row => row.city_name), datasets: [{ data: missing.map(row => row.missing_pct), backgroundColor: missing.map(row => cityColor(row.city_name, theme)), maxBarThickness: 22, borderRadius: 4 }] }
  return <ChartFrame title={t('quality.missingTitle')} headers={[t('table.city'), t('table.missing')]} rows={missing.map(row => [row.city_name, row.missing_pct == null ? null : percent(row.missing_pct)])}>
    <Bar role="img" aria-label={t('quality.missingTitle')} data={data} options={options} />
  </ChartFrame>
}
