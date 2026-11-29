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
  return <main className="analysis-stack">
    <QualityCards kpis={data.kpis} cities={data.cities} />
    <div className="analysis-pair coverage-pair">
      <Panel title={t('quality.missingTitle')} subtitle={period} icon="check">
        <MissingChart missing={data.missing} />
        <p className="insight">{t('quality.limitations')}</p>
        <ChartWhy>{t('overview.methodText')}</ChartWhy>
      </Panel>
      <Panel title={t('overview.recap')} subtitle={period} icon="layers">
        <RecapTable missing={data.missing} />
      </Panel>
    </div>
  </main>
}
