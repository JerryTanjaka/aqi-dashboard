import { useLang } from '../context/LanguageContext'

export default function LoadingState() {
  const { t } = useLang()
  return <main role="status" aria-label={t('data.loading')}>
    <div className="kpi-grid" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => <div key={i} className="aeris-panel kpi-card"><div className="h-3 w-3/5 rounded bg-panel-2" /><div className="mt-4 h-8 w-2/5 rounded bg-panel-2" /></div>)}
    </div>
    <div className="overview-grid" aria-hidden="true">
      <div className="aeris-panel"><div className="h-full min-h-60 rounded bg-panel-2" /></div>
      <div className="aeris-panel"><div className="h-full min-h-60 rounded bg-panel-2" /></div>
    </div>
  </main>
}
