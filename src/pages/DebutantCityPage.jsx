import { useLang } from '../context/LanguageContext'
import CitySelect from '../components/CitySelect'
import Panel from '../components/Panel'
import PollutantTable from '../components/PollutantTable'
import LineChart from '../components/charts/LineChart'
import ReadingGuide from '../components/ReadingGuide'
import CityBanner from '../components/layout/CityBanner'
import { formatPeriod, formatValue } from '../lib/observations'

export default function DebutantCityPage({ data, dataParams, cityOptions }) {
  const { t, lang } = useLang()
  const city = dataParams.city
  const observation = data.cities.find(row => row.city_name === city)
  const period = formatPeriod(data.timeseries, lang)

  return <main className="analysis-stack">
    {observation && <CityBanner observation={observation} />}
    <div className="analysis-pair city-reading-layout">
      <Panel title={t('beginner.cityPanel')} subtitle={period} icon="pin">
        <div className="inline-city-picker">
          <p>{t('beginner.citySelect')}</p>
          <CitySelect cities={cityOptions} label={t('beginner.citySelect')} />
        </div>
        {observation ? <>
          <div className="reading-stat"><span>{t('kpi.avg')}</span><strong>{formatValue(observation.avg_aqi, lang, { maximumFractionDigits: 2 })}</strong></div>
          <p className="mt-3 text-muted">{formatValue(observation.nb_mesures, lang)} {t('table.measurements').toLowerCase()}</p>
        </> : <p className="text-muted">{t(city ? 'data.empty' : 'mycity.empty')}</p>}
        <ReadingGuide topics={['aqi']} />
      </Panel>
      {observation && <Panel title={t('mycity.trendTitle')} subtitle={period} icon="trend">
        <LineChart timeseries={data.timeseries} />
        <ReadingGuide topics={['day']} />
      </Panel>}
    </div>
    {observation && <Panel title={t('compare.concentrations')} subtitle={period} icon="layers">
      <ReadingGuide topics={['particles', 'gas']} />
      <PollutantTable averages={data.pollutants.find(row => row.city_name === city)} />
    </Panel>}
  </main>
}
