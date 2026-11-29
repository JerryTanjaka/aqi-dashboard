import { useLang } from '../../context/LanguageContext'
import { pollutantLabels } from '../../lib/theme'
import { formatValue } from '../../lib/observations'

const labels = { ...pollutantLabels, aqi: 'AQI' }

// Résumé lisible de la matrice : lien de chaque polluant avec l'AQI et paires extrêmes.
export default function CorrelationHighlights({ matrix }) {
  const { t, lang } = useLang()
  const fmt = value => formatValue(value, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const names = matrix.map(row => row.name)
  const aqi = names.indexOf('aqi')
  const withAqi = aqi < 0 ? [] : matrix
    .map((row, i) => ({ name: row.name, r: i === aqi ? null : row.values[aqi] }))
    .filter(item => Number.isFinite(item.r))
    .sort((a, b) => b.r - a.r)
  const pairs = []
  matrix.forEach((row, i) => row.values.forEach((r, j) => {
    if (j > i && i !== aqi && j !== aqi && Number.isFinite(r)) pairs.push({ a: row.name, b: names[j], r })
  }))
  const positive = pairs.reduce((best, pair) => !best || pair.r > best.r ? pair : best, null)
  const negative = pairs.reduce((best, pair) => pair.r < 0 && (!best || pair.r < best.r) ? pair : best, null)
  if (!withAqi.length && !positive) return <p className="status-box">{t('data.empty')}</p>

  return <div className="corr-highlights">
    {withAqi.length > 0 && <section aria-labelledby="corr-aqi-title">
      <h3 id="corr-aqi-title">{t('corr.aqiLinks')}</h3>
      <ul className="diverging-list">
        {withAqi.map(({ name, r }) => <li key={name}>
          <span className="diverging-label">{labels[name] ?? name}</span>
          <span className="diverging-track" aria-hidden="true">
            <span className="diverging-bar" data-sign={r < 0 ? 'negative' : 'positive'} style={{ width: Math.min(1, Math.abs(r)) * 50 + '%' }} />
          </span>
          <strong>{fmt(r)}</strong>
        </li>)}
      </ul>
      <p className="diverging-scale" aria-hidden="true"><span>−1</span><span>0</span><span>+1</span></p>
    </section>}
    {positive && <section aria-labelledby="corr-pairs-title">
      <h3 id="corr-pairs-title">{t('corr.pairs')}</h3>
      <dl className="corr-pairs">
        <div><dt>{t('corr.strongestPositive')}</dt><dd>{labels[positive.a]} × {labels[positive.b]}<strong>r = {fmt(positive.r)}</strong></dd></div>
        {negative && <div><dt>{t('corr.strongestNegative')}</dt><dd>{labels[negative.a]} × {labels[negative.b]}<strong data-sign="negative">r = {fmt(negative.r)}</strong></dd></div>}
      </dl>
    </section>}
  </div>
}
