// Sitenin genel ayarları. Kod bilmeyen biri de burayı değiştirebilir.

// GitHub deposunun adresi (sayfanın sağ üstündeki "Kaynak kodu" bağlantısı).
export const DEPO_URL = 'https://github.com/isleyenahmet/haritalarlaCografya';

// Taslak mod: doğrulanmamış (dogrulandi: false) öğeleri de gösterir.
// Geliştirirken (npm run dev) her zaman açıktır.
// Yayında açmak için: VITE_TASLAK=1 npm run build
export const TASLAK_MOD = import.meta.env.DEV || import.meta.env.VITE_TASLAK === '1';

// Katmanlar: veri dosyasındaki "katman" değeri → görünen ad ve renk.
export const KATMANLAR = [
  { id: 'gol', ad: 'Göller', tekil: 'Göl', renk: '#1F5C7A' },
  { id: 'dag', ad: 'Dağlar', tekil: 'Dağ', renk: '#8A3B12' },
  { id: 'ova', ad: 'Ovalar', tekil: 'Ova', renk: '#4D6B1F' },
];

// Simgelerin içindeki çizgi ikonlar (24x24 SVG yolları).
export const IKONLAR = {
  gol: 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  dag: 'M2.5 19 9.5 6.5l4.5 8 2.5-4 5 8.5z',
  ova: 'M3 18h18M5 13.5h14M8 9h8',
};
