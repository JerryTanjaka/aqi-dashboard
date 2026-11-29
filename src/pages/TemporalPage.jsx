import { loadPatterns } from '../lib/api'
import useAnalysis from '../lib/useAnalysis'
import { formatPeriod } from '../lib/observations'
import { useLang } from '../context/LanguageContext'
import Panel from '../components/Panel'
import ChartWhy from '../components/ChartWhy'
import AnalysisState from '../components/AnalysisState'
import Heatmap from '../components/charts/Heatmap'
import WeekendBar from '../components/charts/WeekendBar'
import MonthlyLine from '../components/charts/MonthlyLine'

export default function TemporalPage({ data, dataParams }) {
  const { t, lang } = useLang()
  const analysis = useAnalysis(loadPatterns, dataParams)
  const patterns = analysis.data
  const period = formatPeriod(data.timeseries, lang)
  return <main className="analysis-stack"><div className="bento">
    <Panel className="span-12" title={t('temporal.heatTitle')} subtitle={period} icon="calendar">
      {patterns ? <><Heatmap rows={patterns.heatmap} /><p className="insight">{t('temporal.timezone')}</p><ChartWhy>{t('temporal.heatWhy')}</ChartWhy></> : <AnalysisState {...analysis} />}
    </Panel>
    {patterns && <>
      <Panel className="span-5 stretch" title={t('temporal.weekendTitle')} icon="chart"><WeekendBar rows={patterns.weekend} /><ChartWhy>{t('temporal.weekendWhy')}</ChartWhy></Panel>
      <Panel className="span-7 stretch" title={t('temporal.monthlyTitle')} icon="trend"><MonthlyLine rows={patterns.monthly} /><ChartWhy>{t('temporal.monthlyWhy')}</ChartWhy></Panel>
    </>}
  </div></main>
}
