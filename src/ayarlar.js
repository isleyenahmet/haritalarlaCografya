// Sitenin genel ayarları. Kod bilmeyen biri de burayı değiştirebilir.

// GitHub deposunun adresi (sayfanın sağ üstündeki "Kaynak kodu" bağlantısı).
export const DEPO_URL = 'https://github.com/isleyenahmet/haritalarlaCografya';

// Taslak mod: doğrulanmamış (dogrulandi: false) öğeleri de gösterir.
// Geliştirirken (npm run dev) her zaman açıktır.
// Yayında açmak için: VITE_TASLAK=1 npm run build
export const TASLAK_MOD = import.meta.env.DEV || import.meta.env.VITE_TASLAK === '1';

// Katmanlar: veri dosyasındaki "katman" değeri → görünen ad ve renk.
// Yeni katman eklemek için: data/ klasörüne bir JSON dosyası koyun, buraya bir satır ve aşağıya bir ikon ekleyin.
export const KATMANLAR = [
  { id: 'il', ad: 'İller', tekil: 'İl', renk: '#2B2418' },
  { id: 'gol', ad: 'Göller', tekil: 'Göl', renk: '#1F5C7A' },
  { id: 'dag', ad: 'Dağlar', tekil: 'Dağ', renk: '#8A3B12' },
  { id: 'ova', ad: 'Ovalar', tekil: 'Ova', renk: '#4D6B1F' },
  { id: 'maden', ad: 'Madenler', tekil: 'Maden', renk: '#5B4A8B' },
  { id: 'enerji', ad: 'Enerji', tekil: 'Enerji', renk: '#9A6A00' },
  { id: 'plato', ad: 'Platolar', tekil: 'Plato', renk: '#4A5560' },
  { id: 'gecit', ad: 'Geçitler', tekil: 'Geçit', renk: '#A3344F' },
  { id: 'kiyi', ad: 'Kıyı şekilleri', tekil: 'Kıyı şekli', renk: '#1E6F6F' },
];

// Simgelerin içindeki çizgi ikonlar (24x24 SVG yolları).
export const IKONLAR = {
  il: 'M3 7h18v10H3zM7 12h4M14 12h3',
  gol: 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  dag: 'M2.5 19 9.5 6.5l4.5 8 2.5-4 5 8.5z',
  ova: 'M3 18h18M5 13.5h14M8 9h8',
  maden: 'M7 4h10l4 5-9 11L3 9zM3 9h18M9.5 4 8 9l4 11 4-11-1.5-5',
  enerji: 'M13 2 4 14h7l-1 8 9-12h-7z',
  plato: 'M2 19h20M4 19l3-9h10l3 9M7 10h10',
  gecit: 'M2 19 8 7l4 6 4-6 6 12M12 13v6',
  kiyi: 'M12 6.5V20M8 10h8M5 14a7 7 0 0 0 14 0M12 2.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
};

// "Haritada bul" modu
// Tur başına soru sayısı seçenekleri ("Hepsi" ayrıca her zaman vardır) ve varsayılan
export const BUL_SORU_SECENEKLERI = [10, 20];
export const BUL_SORU_SAYISI = 10;

// Tıklama doğru yere bu kadar km yakınsa tam puan (100) alınır.
// Büyük göller, uzun dağ sıraları gibi geniş yerlerde veri dosyasına
// "tolerans_km" yazılarak bu değer o öğe için büyütülebilir.
export const BUL_TOLERANS_KM = {
  il: 0, // illerde il sınırının içine tıklamak tam puan
  gol: 20,
  dag: 20,
  ova: 30,
  maden: 15,
  enerji: 15,
  plato: 35,
  gecit: 15,
  kiyi: 15,
};
