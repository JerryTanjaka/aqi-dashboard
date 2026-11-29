import { Scatter } from 'react-chartjs-2'
import { useLang } from '../../context/LanguageContext'
import { useTheme } from '../../context/ThemeContext'
import { chartAxis, chartOptions, cityColor } from '../../lib/theme'
import ChartFrame from './ChartFrame'

export default function ScatterChart({ samples }) {
  const { lang, t } = useLang()
  const { theme } = useTheme()
  const rows = samples.filter(row => Number.isFinite(row.pm2_5) && Number.isFinite(row.aqi))
  if (!rows.length) return <p className="status-box">{t('data.empty')}</p>
  const groups = new Map()
  for (const row of rows) {
    if (!groups.has(row.city_name)) groups.set(row.city_name, [])
    groups.get(row.city_name).push({ x: row.pm2_5, y: row.aqi })
  }
  const options = chartOptions(lang)
  options.scales = { x: chartAxis({ title: 'PM₂.₅ (µg/m³)' }), y: chartAxis({ title: 'AQI', vertical: true }) }
  const datasets = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([name, data], index) => ({
    label: name, data, pointRadius: 3, pointHoverRadius: 5,
    pointStyle: ['circle', 'rect', 'triangle', 'rectRot', 'rectRounded'][index % 5],
    backgroundColor: cityColor(name, theme) + 'bf', borderColor: cityColor(name, theme),
  }))
  return <>
    <div className="chart-legend" aria-label={t('overview.series')}>
      {datasets.map(({ label, borderColor }) => <span key={label}><i style={{ background: borderColor }} />{label}</span>)}
    </div>
    <ChartFrame title={t('corr.scatterTitle')} headers={[t('table.city'), 'PM₂.₅ (µg/m³)', 'AQI']} rows={rows.map(row => [row.city_name, row.pm2_5, row.aqi])}>
      <Scatter role="img" aria-label={t('corr.scatterTitle')} data={{ datasets }} options={options} />
    </ChartFrame>
  </>
}
