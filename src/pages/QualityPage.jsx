import QualityCards from '../components/QualityCards'
import Panel from '../components/Panel'
import ChartWhy from '../components/ChartWhy'
import MissingChart from '../components/charts/MissingChart'
import RecapTable from '../components/RecapTable'
import { useLang } from '../context/LanguageContext'
import { formatPeriod } from '../lib/observations'

export default function QualityPage({ data }) {
  const { t, lang } = useLang()
  const period = formatPeriod(data.timeseries, lang)
  return <main className="analysis-stack"><div className="bento">
    <QualityCards kpis={data.kpis} cities={data.cities} />
      <Panel className="span-5" title={t('quality.missingTitle')} subtitle={period} icon="check">
        <MissingChart missing={data.missing} />
        <p className="insight">{t('quality.limitations')}</p>
        <ChartWhy>{t('overview.methodText')}</ChartWhy>
      </Panel>
      <Panel className="span-7" title={t('overview.recap')} icon="layers">
        <RecapTable missing={data.missing} />
      </Panel>
  </div></main>
}
