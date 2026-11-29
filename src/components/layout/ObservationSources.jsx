import { useLang } from '../../context/LanguageContext'
import { formatPeriod } from '../../lib/observations'
import notebook from '../../../analysis.ipynb?url'

export default function ObservationSources({ range }) {
  const { t, lang } = useLang()
  const period = formatPeriod([{ full_date: range.min }, { full_date: range.max }], lang)

  return <footer id="sources" className="observation-sources" tabIndex={-1} aria-labelledby="sources-title">
    <div className="sources-intro">
      <h2 id="sources-title">{t('sources.title')}</h2>
      <p>{t('sources.provenance')}</p>
    </div>
    <div className="sources-method">
      <h3>{t('sources.acquisition')}</h3>
      <p>{t('sources.unknown')}</p>
      {period && <p className="sources-period"><strong>{t('sources.coverage')}</strong> {period}</p>}
    </div>
    <nav aria-label={t('sources.links')} className="sources-links">
      <a href="/api/timeseries">{t('sources.series')} <span aria-hidden="true">↗</span></a>
      <a href={notebook} download="analysis.ipynb">{t('sources.notebook')} <span aria-hidden="true">↗</span></a>
      <a href="/api/cities">{t('sources.query')} <span aria-hidden="true">↗</span></a>
    </nav>
  </footer>
}
