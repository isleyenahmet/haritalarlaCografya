// Haritanın geometri dosyasını (public/geo/turkiye.topo.json) ham Natural Earth verisinden üretir.
//
// Ham dosyalar depoda tutulmaz (çok büyükler). Önce şu üç dosyayı indirip ham-veri/ klasörüne koyun:
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson
// Sonra: npm run harita
//
// Natural Earth kamu malıdır (public domain); kullanmak için izin gerekmez.

import mapshaper from 'mapshaper';

const KUTU = '22,33,48,45.5'; // boylam/enlem: haritada görünecek alan
const SADELESTIRME = '35%';

// Üç kaynak dosya birlikte okunur; her biri topojson içinde ayrı bir katman olarak kalır.
await mapshaper.runCommands(
  [
    `-i ham-veri/ne_10m_admin_0_countries.geojson ham-veri/ne_10m_admin_1_states_provinces.geojson ham-veri/ne_10m_lakes.geojson combine-files`,
    // ulkeler
    `-clip target=ne_10m_admin_0_countries bbox=${KUTU}`,
    `-filter-fields target=ne_10m_admin_0_countries ADM0_A3,NAME_TR`,
    `-rename-fields target=ne_10m_admin_0_countries kod=ADM0_A3,ad=NAME_TR`,
    `-rename-layers target=ne_10m_admin_0_countries ulkeler`,
    // iller
    `-filter target=ne_10m_admin_1_states_provinces "adm0_a3 === 'TUR'"`,
    `-filter-fields target=ne_10m_admin_1_states_provinces name_tr,iso_3166_2`,
    `-rename-fields target=ne_10m_admin_1_states_provinces ad=name_tr,kod=iso_3166_2`,
    `-rename-layers target=ne_10m_admin_1_states_provinces iller`,
    `-dissolve target=iller + name=turkiye`,
    // göller
    `-clip target=ne_10m_lakes bbox=${KUTU}`,
    `-filter-fields target=ne_10m_lakes name_tr`,
    `-rename-fields target=ne_10m_lakes ad=name_tr`,
    `-rename-layers target=ne_10m_lakes goller`,
    // sadeleştir ve yaz
    `-simplify target=* ${SADELESTIRME} keep-shapes`,
    `-o target=* format=topojson quantization=1e5 precision=0.0001 public/geo/turkiye.topo.json`,
  ].join(' ')
);

console.log('Yazıldı: public/geo/turkiye.topo.json');
