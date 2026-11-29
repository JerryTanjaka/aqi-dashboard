import { Bar } from 'react-chartjs-2'
import { useLang } from '../../context/LanguageContext'
import { useTheme } from '../../context/ThemeContext'
import { chartAxis, chartOptions, cityColor, pollutantLabels } from '../../lib/theme'
import ChartFrame from './ChartFrame'

export default function StackedPollutants({ rows }) {
  const { t, lang } = useLang()
  const { theme } = useTheme()
  if (!rows.length) return <p className="status-box">{t('data.empty')}</p>
  const keys = Object.keys(pollutantLabels)
  return <div className="pollutant-grid">
    {keys.map(key => {
      const title = pollutantLabels[key]
      const options = chartOptions(lang)
      options.scales = { x: chartAxis(), y: chartAxis({ vertical: true, beginAtZero: true, maxTicksLimit: 4, title: 'µg/m³' }) }
      options.scales.x.ticks.callback = () => ''
      options.plugins.tooltip.callbacks = { label: item => item.formattedValue + ' µg/m³' }
      const data = { labels: rows.map(row => row.city_name), datasets: [{ data: rows.map(row => row[key]), backgroundColor: rows.map(row => cityColor(row.city_name, theme)), borderRadius: 3, maxBarThickness: 20 }] }
      return <section className="small-multiple" key={key}>
        <h3>{title}</h3>
        {rows.some(row => Number.isFinite(row[key])) ? <ChartFrame title={title} className="small-chart" headers={[t('table.city'), 'µg/m³']} rows={rows.map(row => [row.city_name, row[key]])}>
          <Bar role="img" aria-label={title + ' (µg/m³)'} data={data} options={options} />
        </ChartFrame> : <p className="text-muted">{t('data.unavailable')}</p>}
      </section>
    })}
  </div>
}
