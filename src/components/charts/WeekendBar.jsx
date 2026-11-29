import { Bar } from 'react-chartjs-2'
import { useLang } from '../../context/LanguageContext'
import { useTheme } from '../../context/ThemeContext'
import { chartAxis, chartOptions, cssVar } from '../../lib/theme'
import ChartFrame from './ChartFrame'

export default function WeekendBar({ rows }) {
  const { t, lang } = useLang()
  useTheme()
  if (!rows.some(row => Number.isFinite(row.avg_aqi))) return <p className="status-box">{t('data.empty')}</p>
  const cities = [...new Set(rows.map(row => row.city_name))].sort()
  const days = [false, true]
  const color = [cssVar('--chart-weekday'), cssVar('--chart-weekend')]
  const labels = [t('chart.weekday'), t('chart.weekend')]
  const values = new Map(rows.map(row => [JSON.stringify([row.city_name, row.is_weekend]), row.avg_aqi]))
  const value = (city, weekend) => values.get(JSON.stringify([city, weekend])) ?? null
  const data = { labels: cities, datasets: days.map((weekend, i) => ({
    label: labels[i], backgroundColor: color[i], data: cities.map(city => value(city, weekend)), maxBarThickness: 24, borderRadius: 3,
  })) }
  const options = chartOptions(lang)
  options.scales = { x: chartAxis(), y: chartAxis({ vertical: true, beginAtZero: true, title: t('chart.aqiAvg') }) }
  return <>
    <div className="chart-legend">{labels.map((label, i) => <span key={label}><i style={{ background: color[i] }} />{label}</span>)}</div>
    <ChartFrame title={t('temporal.weekendTitle')} headers={[t('table.city'), ...labels]} rows={cities.map(city => [city, ...days.map(weekend => value(city, weekend))])}>
      <Bar role="img" aria-label={t('temporal.weekendTitle')} data={data} options={options} />
    </ChartFrame>
  </>
}
