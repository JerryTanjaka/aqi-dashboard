import { useFilters } from '../context/FilterContext'
import { useLang } from '../context/LanguageContext'
import AtlasFeature, { AtlasPhotoCredit } from '../components/layout/AtlasFeature'
import Panel from '../components/Panel'
import ChartWhy from '../components/ChartWhy'
import ReadingGuide from '../components/ReadingGuide'
import DonutCityShare from '../components/charts/DonutCityShare'
import { formatPeriod, formatValue } from '../lib/observations'

export default function DebutantHomePage({ data, onPageChange, activeParams, dataParams, cityOptions }) {
  const { setCity } = useFilters()
  const { t, lang } = useLang()
  const period = formatPeriod(data.timeseries, lang)
  const several = data.cities.length > 1
  const cities = [...data.cities].sort((a, b) => a.city_name.localeCompare(b.city_name, lang))

  return <main className="overview-main">
    <AtlasFeature kpis={data.kpis} cities={data.cities} period={period} dataParams={dataParams} cityOptions={cityOptions} canFilter={Boolean(activeParams)} />
    <section id="observations" className="atlas-analysis" tabIndex={-1} aria-labelledby="atlas-analysis-title">
      <div className="atlas-analysis-heading"><h2 id="atlas-analysis-title">{t('atlas.beginnerAnalysis')}</h2>{period && <p>{period}</p>}</div>
      <ReadingGuide topics={['aqi', 'maximum', 'coverage']} />
      <div className="bento">
        {several && <Panel className="span-7" icon="chart" title={t('home.sourceTitle')} subtitle={t('home.sourceSubtitle')}>
          <DonutCityShare cities={data.cities} />
          <p className="distribution-note">{t('beginner.shareNote')}</p>
          <ChartWhy>{t('overview.methodText')}{' '}<AtlasPhotoCredit /></ChartWhy>
        </Panel>}
        <Panel className={several ? 'span-5' : 'span-12'} icon="pin" title={t('overview.locations')} subtitle={period}>
          {cities.length ? <ul className="city-links">
            {cities.map(row => <li key={row.city_name}>
              <button disabled={!activeParams} onClick={() => { setCity(row.city_name); onPageChange('ma-ville') }}>
                <span>{row.city_name}</span>
                <strong>{row.avg_aqi == null ? t('data.unavailable') : formatValue(row.avg_aqi, lang, { maximumFractionDigits: 2 }) + ' AQI'}</strong>
              </button>
            </li>)}
          </ul> : <p className="text-muted">{t('data.empty')}</p>}
          <button className="ranking-action text-action" onClick={() => onPageChange('evolution')}>{t('beginner.explore')}</button>
        </Panel>
      </div>
    </section>
  </main>
}
