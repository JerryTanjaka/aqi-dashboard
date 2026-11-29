import { useLang } from '../../context/LanguageContext'
import { cityPhotos } from '../../data/cityPhotos'
import { formatValue } from '../../lib/observations'
import { AtlasPhotoCredit } from './AtlasFeature'

export default function CityBanner({ observation }) {
  const { t, lang } = useLang()
  const photo = cityPhotos[observation.city_name]
  return <section className="city-banner" aria-label={observation.city_name}>
    {photo && <>
      <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 1460px) 100vw, 1460px" width={photo.width} height={photo.height} alt="" decoding="async" />
      <p className="city-banner-credit"><span className="sr-only">{t(photo.description)}. </span><AtlasPhotoCredit photo={photo} /></p>
    </>}
    <div className="city-banner-body">
      <h2>{observation.city_name}</h2>
      <dl>
        <div><dt>{t('kpi.avg')}</dt><dd>{formatValue(observation.avg_aqi, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd></div>
        <div><dt>{t('table.measurements')}</dt><dd>{formatValue(observation.nb_mesures, lang)}</dd></div>
      </dl>
    </div>
  </section>
}
