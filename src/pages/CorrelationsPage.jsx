import { loadCorrelations } from '../lib/api'
import useAnalysis from '../lib/useAnalysis'
import { formatPeriod, formatValue } from '../lib/observations'
import { useLang } from '../context/LanguageContext'
import Panel from '../components/Panel'
import ChartWhy from '../components/ChartWhy'
import AnalysisState from '../components/AnalysisState'
import ScatterChart from '../components/charts/ScatterChart'
import PollutantBar from '../components/charts/PollutantBar'
import CorrelationHighlights from '../components/charts/CorrelationHighlights'
import CorrelationsMatrix from '../components/charts/CorrelationsMatrix'

export default function CorrelationsPage({ data, dataParams }) {
  const { t, lang } = useLang()
  const analysis = useAnalysis(loadCorrelations, dataParams)
  const correlations = analysis.data
  const period = formatPeriod(data.timeseries, lang)
  return <main className="analysis-stack"><div className="bento">
      <Panel className="span-7 stretch" title={t('corr.scatterTitle')} subtitle={period} icon="nodes">
        {correlations ? <>
          <p className="analysis-stat"><strong>Pearson r {formatValue(correlations.rPm25Aqi, lang, { maximumFractionDigits: 3 })}</strong><span>{t('corr.sample', { count: formatValue(correlations.samples.length, lang) })}</span></p>
          <ScatterChart samples={correlations.samples} />
          <ChartWhy>{t('corr.causality')}</ChartWhy>
        </> : <AnalysisState {...analysis} />}
      </Panel>
      {correlations && <Panel className="span-5 stretch corr-avg" title={t('corr.avgTitle')} icon="chart"><PollutantBar averages={correlations.averages} /></Panel>}
    {correlations && <>
      <Panel className="span-7 stretch" title={t('corr.matrixTitle')} subtitle={t('corr.sample', { count: formatValue(correlations.samples.length, lang) })} icon="nodes">
        <CorrelationsMatrix matrix={correlations.samples.length ? correlations.matrix : []} />
        <p className="insight">{t('corr.causality')}</p>
      </Panel>
      <Panel className="span-5 stretch" title={t('corr.highlightsTitle')} icon="info"><CorrelationHighlights matrix={correlations.samples.length ? correlations.matrix : []} /></Panel>
    </>}
  </div></main>
}
