import { useLang } from '../context/LanguageContext'
import { loadPatterns } from '../lib/api'
import useAnalysis from '../lib/useAnalysis'
import { formatPeriod } from '../lib/observations'
import Panel from '../components/Panel'
import ReadingGuide from '../components/ReadingGuide'
import AnalysisState from '../components/AnalysisState'
import LineChart from '../components/charts/LineChart'
import MonthlyLine from '../components/charts/MonthlyLine'

export default function DebutantTrendPage({ data, dataParams }) {
  const { t, lang } = useLang()
  const analysis = useAnalysis(loadPatterns, dataParams)
  const period = formatPeriod(data.timeseries, lang)
  return <main className="analysis-stack trend-reading-layout">
    <Panel title={t('trend.title')} subtitle={period} icon="trend">
      <LineChart timeseries={data.timeseries} />
      <ReadingGuide topics={['day', 'comparison']} />
    </Panel>
    <Panel title={t('trend.monthTitle')} subtitle={period} icon="calendar">
      {analysis.data ? <MonthlyLine rows={analysis.data.monthly} /> : <AnalysisState {...analysis} />}
      <ReadingGuide topics={['month']} />
    </Panel>
  </main>
}
