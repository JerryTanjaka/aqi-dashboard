import { useState } from 'react'
import { useLang } from '../../context/LanguageContext'
import { useTheme } from '../../context/ThemeContext'
import { lerpColor, matrixText, pollutantLabels } from '../../lib/theme'
import { formatValue } from '../../lib/observations'

const labels = { ...pollutantLabels, aqi: 'AQI' }

export default function CorrelationsMatrix({ matrix }) {
  const { t, lang } = useLang()
  const { theme } = useTheme()
  const [selected, setSelected] = useState(null)
  if (!matrix?.length) return <p className="status-box">{t('data.empty')}</p>
  const fmt = value => formatValue(value, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const hue = value => lerpColor(theme === 'dark' ? '#173842' : '#f0f5f5', value < 0 ? (theme === 'dark' ? '#f08a6c' : '#e06a50') : (theme === 'dark' ? '#3fd0be' : '#2a9d94'), Math.min(1, Math.abs(value)))
  const actual = selected && matrix[selected[0]]?.values[selected[1]]
  return <>
    <div className="table-scroll" tabIndex={0} role="region" aria-label={t('corr.matrixTitle')}>
      <table className="matrix-table corr-table">
        <caption className="sr-only">{t('corr.matrixTitle')}</caption>
        <thead><tr><th scope="col">r</th>{matrix.map(({ name }) => <th key={name} scope="col">{labels[name]}</th>)}</tr></thead>
        <tbody>{matrix.map(({ name, values }, i) => <tr key={name}><th scope="row">{labels[name]}</th>{values.map((value, j) => {
          const label = labels[name] + ' × ' + labels[matrix[j].name] + ' · ' + (value == null ? t('data.unavailable') : fmt(value))
          const background = value == null ? null : hue(value)
          return <td key={j}><button className={value == null ? 'matrix-null' : undefined} style={background ? { background, color: matrixText(background) } : undefined} title={label} aria-label={label} aria-pressed={selected?.[0] === i && selected?.[1] === j} onClick={() => setSelected([i, j])}>{value == null ? '—' : fmt(value)}</button></td>
        })}</tr>)}</tbody>
      </table>
    </div>
    <div className="scale-legend"><strong>Pearson r</strong><span>−1</span><span className="color-scale" aria-hidden="true">{[-1, -.5, 0, .5, 1].map(value => <i key={value} style={{ background: hue(value) }} />)}</span><span>+1</span><span className="matrix-null">{t('data.unavailable')}</span></div>
    {selected && <p className="insight" aria-live="polite">{labels[matrix[selected[0]]?.name]} × {labels[matrix[selected[1]]?.name]} · {actual == null ? t('data.unavailable') : 'r = ' + fmt(actual)}</p>}
  </>
}
