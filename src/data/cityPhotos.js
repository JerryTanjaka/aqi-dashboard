import antananarivo from '../assets/antananarivo-rova.webp'
import antananarivoSmall from '../assets/antananarivo-rova-800.webp'
import antsiranana from '../assets/cities/antsiranana.webp'
import antsirananaSmall from '../assets/cities/antsiranana-800.webp'
import mahajanga from '../assets/cities/mahajanga.webp'
import mahajangaSmall from '../assets/cities/mahajanga-800.webp'
import toamasina from '../assets/cities/toamasina.webp'
import toamasinaSmall from '../assets/cities/toamasina-800.webp'
import toliara from '../assets/cities/toliara.webp'
import toliaraSmall from '../assets/cities/toliara-800.webp'

// Photos Wikimedia Commons recadrées et optimisées (WebP, deux largeurs).
// `srcSet` sert la variante 800 px aux petits écrans.
export const cityPhotos = {
  Antananarivo: { src: antananarivo, srcSet: `${antananarivoSmall} 800w, ${antananarivo} 1500w`, file: 'Rova_antananarivo.jpg', author: 'Rjveve', license: '4.0', description: 'atlas.location', width: 1500, height: 844 },
  Antsiranana: { src: antsiranana, srcSet: `${antsirananaSmall} 800w, ${antsiranana} 1200w`, file: 'Street_in_Antsiranana.jpg', author: 'Maurits & Marjol', license: '2.0', description: 'atlas.antsirananaPhoto', width: 1200, height: 675 },
  Mahajanga: { src: mahajanga, srcSet: `${mahajangaSmall} 800w, ${mahajanga} 1600w`, file: 'Bord_de_la_mer_Mahajanga.jpg', author: 'Lalinah', license: '4.0', description: 'atlas.mahajangaPhoto', width: 1600, height: 804 },
  Toamasina: { src: toamasina, srcSet: `${toamasinaSmall} 800w, ${toamasina} 1200w`, file: 'Boulevard_Labourdonnais_Toamasina.jpg', author: 'Privatemajory', license: '4.0', description: 'atlas.toamasinaPhoto', width: 1200, height: 675 },
  Toliara: { src: toliara, srcSet: `${toliaraSmall} 800w, ${toliara} 900w`, file: 'City_Centre_Toliara_2007.jpg', author: 'JialiangGao', license: '4.0', description: 'atlas.toliaraPhoto', width: 900, height: 506 },
}
