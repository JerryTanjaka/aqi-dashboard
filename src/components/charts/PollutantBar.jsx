import { Bar } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LanguageContext'
import { chartAxis, chartOptions, pollutantColor, pollutantLabels } from '../../lib/theme'
import ChartFrame from './ChartFrame'

export default function PollutantBar({ averages }) {
  const { lang, t } = useLang()
  const { theme } = useTheme()
  const pairs = Object.entries(pollutantLabels).filter(([key]) => Number.isFinite(averages?.[key])).sort(([a], [b]) => averages[b] - averages[a])
  if (!pairs.length) return <p className="status-box">{t('data.empty')}</p>
  const options = chartOptions(lang)
  options.indexAxis = 'y'
  options.scales = { x: chartAxis({ vertical: true, beginAtZero: true, title: 'µg/m³' }), y: chartAxis() }
  options.plugins.tooltip.callbacks = { label: item => item.formattedValue + ' µg/m³' }
  const data = { labels: pairs.map(([, label]) => label), datasets: [{ data: pairs.map(([key]) => averages[key]), backgroundColor: pairs.map(([key]) => pollutantColor(key, theme)), maxBarThickness: 19, borderRadius: 3 }] }
  return <ChartFrame title={t('corr.avgTitle')} headers={[t('table.pollutant'), 'µg/m³']} rows={pairs.map(([key, label]) => [label, averages[key]])}>
    <Bar role="img" aria-label={t('corr.avgTitle') + ' (µg/m³)'} data={data} options={options} />
  </ChartFrame>
}
