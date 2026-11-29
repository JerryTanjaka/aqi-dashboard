import { Bar } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LanguageContext'
import { chartAxis, chartOptions, cityColor } from '../../lib/theme'
import ChartFrame from './ChartFrame'

const endLabels = {
  id: 'aerisBarValues',
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart
    const format = new Intl.NumberFormat(chart.options.locale, { maximumFractionDigits: 2 })
    ctx.save()
    ctx.fillStyle = chart.options.color
    ctx.font = '600 11px system-ui'
    ctx.textBaseline = 'middle'
    for (const [index, bar] of chart.getDatasetMeta(0).data.entries()) {
      const value = chart.data.datasets[0].data[index]
      if (value == null) continue
      const label = format.format(value)
      ctx.fillText(label, Math.min(bar.x + 6, chartArea.right + 34 - ctx.measureText(label).width), bar.y)
    }
    ctx.restore()
  },
}

export default function BarCities({ cities, selected, onSelect }) {
  const { lang, t } = useLang()
  const { theme } = useTheme()
  const title = t('compare.barTitle')
  if (!cities.some(row => Number.isFinite(row.avg_aqi))) return <p className="status-box">{t('data.empty')}</p>
  const options = chartOptions(lang)
  options.indexAxis = 'y'
  options.layout = { padding: { right: 37 } }
  options.scales = { x: chartAxis({ vertical: true, beginAtZero: true, title: t('chart.aqiAvg') }), y: { ...chartAxis(), ticks: { ...chartAxis().ticks, autoSkip: false } } }
  options.onClick = (_, elements) => {
    if (elements.length && onSelect) onSelect(cities[elements[0].index].city_name)
  }
  const data = {
    labels: cities.map(row => row.city_name),
    datasets: [{ label: t('chart.aqiAvg'), data: cities.map(row => row.avg_aqi), borderRadius: 4, maxBarThickness: 22, backgroundColor: cities.map(row => cityColor(row.city_name, theme) + (selected && selected !== row.city_name ? 'ac' : '')) }],
  }
  return <ChartFrame title={title} headers={[t('table.city'), t('chart.aqiAvg')]} rows={cities.map(row => [row.city_name, row.avg_aqi])}>
    <Bar role="img" aria-label={title} data={data} options={options} plugins={[endLabels]} />
  </ChartFrame>
}
