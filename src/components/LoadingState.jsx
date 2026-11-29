import { useLang } from '../context/LanguageContext'
import AtlasFeature from './layout/AtlasFeature'

const NO_CITIES = []
const NO_PARAMS = {}

function PanelSkeleton({ className = '', size = '' }) {
  return <div className={`aeris-panel skeleton-panel ${className}`}>
    <div className="panel-heading"><span className="panel-icon" /><div className="panel-title"><span className="skeleton skeleton-title" /><span className="skeleton skeleton-subtitle" /></div></div>
    <span className={`skeleton skeleton-chart ${size}`} />
  </div>
}

// Reprend la mise en page réelle (bande atlas sur l'accueil, bento ailleurs) pour éviter un saut à l'arrivée des données.
export default function LoadingState({ page }) {
  const { t } = useLang()
  const atlas = page === 'overview' || page === 'accueil'
  return <main className={atlas ? 'overview-main loading-state' : 'loading-state'}>
    <p role="status" className="sr-only">{t('data.loading')}</p>
    {atlas && <AtlasFeature loading kpis={null} cities={NO_CITIES} dataParams={NO_PARAMS} cityOptions={NO_CITIES} canFilter={false} />}
    <section id={atlas ? 'observations' : undefined} className={atlas ? 'atlas-analysis' : undefined} aria-hidden="true">
      {atlas && <div className="atlas-analysis-heading"><h2>{t(page === 'overview' ? 'atlas.analysis' : 'atlas.beginnerAnalysis')}</h2></div>}
      <div className="bento">
        <PanelSkeleton className="span-8" size="tall" />
        <div className="bento-col span-4"><PanelSkeleton /><PanelSkeleton size="short" /></div>
      </div>
    </section>
  </main>
}
