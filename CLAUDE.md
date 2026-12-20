# Haritalarla Coğrafya

KPSS ve AGS'ye hazırlanan adayların Türkiye coğrafyasını dilsiz harita üzerinde çalışabildiği, ücretsiz ve açık kaynak bir web uygulaması. Amaç, kâğıda harita çıktısı alıp üzerine yazarak çalışmanın yerini almak.

## Değişmez kararlar

- Yalnızca web. Ayrı bir mobil uygulama yok. Masaüstü öncelikli; telefon tarayıcısında bozulmaması yeterli.
- Statik site: sunucu yok, veritabanı yok, login yok. Kullanıcı siteyi açar ve çalışır.
- Kapsam yalnızca Türkiye coğrafyası. Tek bir veri seti hem KPSS hem AGS için kullanılır.
- Açık kaynak: kod MIT, içerik (data/ klasörü) CC BY-SA 4.0.
- Arayüz dili Türkçe.
- Önce küçük bir MVP yayınlanır, düzen ve yeni özellikler yolda eklenir.

## MVP kapsamı

Var:
- Klasik atlas görünümlü Türkiye dilsiz haritası (il sınırları ince çizgiyle).
- Üç katman: dağlar, göller, ovalar. Her öğe haritada bir simge.
- Simgeye tıklayınca adı görünür, tekrar tıklayınca gizlenir.
- Kategori filtresi: Tümü / Göller / Dağlar / Ovalar (sayılarıyla).
- "Tüm isimleri göster" ve "Hepsini gizle" düğmeleri, "Açılan: x / y" sayacı.
- Sayfanın altında veri kaynakları ve lisans atıfları.

MVP sonrası eklenenler: maden ve enerji katmanları, "Haritada bul" modu (mesafeye göre puan, tarayıcıda rekor).
Hâlâ YOK: login, sıralama tablosu, akarsular ve alan katmanları.

## Teknik tercih

- Vite + düz JavaScript. Çerçeve (React vb.) yok; bağımlılıkları az tut.
- Harita tarayıcıda SVG olarak çizilir: `d3-geo` + `topojson-client`.
- Projeksiyon: `d3.geoConicConformal().parallels([37, 41]).rotate([-35.2, 0])`, Türkiye'ye `fitExtent` ile oturtulur.
- Harici harita karo (tile) servisi kullanılmaz.
- Simgeler gerçek `<button>` öğeleridir, `aria-label` taşır, klavyeyle kullanılabilir.
- Yayın: GitHub Pages (GitHub Actions ile otomatik).

## Harita verisi (geometri)

- Ülke sınırları, 81 il sınırı ve göller: Natural Earth 1:10m (kamu malı, atıf zorunlu değil ama dipnotta belirtiliyor).
- `scripts/harita-hazirla.mjs` ham dosyaları (`ham-veri/`, git'e girmez) mapshaper ile %35 sadeleştirip tek dosyaya yazar: `public/geo/turkiye.topo.json`. Katmanlar: `ulkeler`, `iller`, `turkiye` (illerin birleşimi), `goller`.
- Natural Earth'te küçük göllerin (İznik, Sapanca, Manyas vb.) alanı yok; bunlar yalnızca simgeyle gösterilir.
- Yayınevi ve ders kitabı haritaları taranmaz, üzerinden çizilmez (telifli).

## İçerik verisi

Her katman ayrı bir dosya: `data/iller.json`, `data/daglar.json`, `data/goller.json`, `data/ovalar.json`, `data/madenler.json`, `data/enerji.json`, `data/platolar.json`, `data/gecitler.json`, `data/kiyi.json`. `data/` altındaki her `.json` dosyası `import.meta.glob` ile otomatik yüklenir; yeni katman = yeni JSON dosyası + `src/ayarlar.js`'te `KATMANLAR` ve `IKONLAR`'a birer satır. Her dosya bir dizi öğe içerir:

```json
{
  "id": "tuz-golu",
  "ad": "Tuz Gölü",
  "katman": "gol",
  "olusum": "tektonik",
  "konum": [33.35, 38.75],
  "bolge": "İç Anadolu",
  "kaynak": "MEB Coğrafya ders kitabı; konum: Wikidata",
  "dogrulandi": false
}
```

Kurallar:
- `id`: Türkçe karaktersiz, küçük harf, tireli; benzersiz.
- `katman`: `il` | `dag` | `gol` | `ova` | `maden` | `enerji` | `plato` | `gecit` | `kiyi`.
- `tolerans_km` isteğe bağlı: "Haritada bul" modunda tam puan yarıçapı (büyük göller, dağ sıraları, geniş ovalar için).
- `tur` isteğe bağlı (maden ve enerji katmanlarında maden/kaynak türü: demir, bor, linyit, hidroelektrik, jeotermal…). Maden ve enerji öğelerinin `ad` alanı türü parantez içinde taşır: "Divriği (demir)".
- `konum`: `[boylam, enlem]`, WGS84 ondalık derece. Ova ve plato gibi alanlarda yaklaşık merkez.
- `olusum` isteğe bağlı (göl için: tektonik, karstik, volkanik, set, kıyı set... dağ için: kıvrım, kırılma, volkanik).
- `kaynak` zorunlu.
- `dogrulandi`: Coğrafya öğretmeni kontrol edince `true` yapılır. Yayındaki sitede yalnızca `true` olanlar görünür; geliştirme modunda hepsi görünür ve doğrulanmamışlar işaretlenir.
- Koordinatlar Wikidata'dan (CC0) alınabilir, ama her öğe gözle kontrol edilir.
- Hangi yerlerin listeye gireceği MEB lise coğrafya kitapları ve ÖSYM çıkmış sorularına göre belirlenir. Bu kaynaklardan metin, soru veya harita kopyalanmaz; yalnızca "hangi yer önemli" bilgisi alınır.
- Veri dosyaları kod bilmeyen birinin (öğretmen) düzenleyebileceği kadar sade kalmalı.

## Kod yapısı

- `src/ayarlar.js`: depo adresi (`DEPO_URL`), katman adları/renkleri/ikonları, taslak mod.
- `src/harita.js`: `Harita` sınıfı. SVG'yi çizer; tekerlek ile yakınlaştırma (1x–6x), sürükleyerek kaydırma, +/−/sıfırla. Yakınlaştırma SVG `viewBox` değiştirerek yapılır; çizgiler `vector-effect: non-scaling-stroke`.
- `src/main.js`: veriyi yükler, simgeleri (HTML `<button>`) haritanın üstüne yüzde konumla yerleştirir, filtre/sayaç/göster-gizle, mod geçişi (Çalış / Haritada bul).
- İller (`katman: 'il'`): `data/iller.json` 81 kayıt; `plaka` alanı ("06") haritadaki il şekline `TR-<plaka>` koduyla bağlanır. `konum` ilin içinde kalan etiket noktası (Natural Earth il poligonunun en büyük parçasına polylabel ile hesaplandı). Ad/plaka/bölge 81 il listesiyle karşılaştırıldığı için `dogrulandi: true`. Simgede ikon yerine plaka yazar; açılınca il `harita.ilVurgula` ile boyanır; çalışma modunda il alanına tıklamak da açar/kapatır. "Tümü" kategorisi illeri kapsamaz. Bul modunda il için mesafe: tıklanan nokta ilin içindeyse 0, değilse il sınırı köşelerine en kısa mesafe (`harita.ilMesafeKm`); doğru il yeşil, tıklanan yanlış il kırmızımsı boyanır.
- `src/yanlislar.js`: "Yanlışlarım" listesi (`localStorage`, `haritalarla-cografya:yanlislar`, id → kaçırma sayısı). Bul modunda puan < 70 listeye ekler, ≥ 90 çıkarır. `main.js`'te `yanlis` sanal kategorisi bu listeyi filtreler; düğmesi yalnızca listede yer varken görünür.
- `src/bul.js`: "Haritada bul" modu. Tur uzunluğu 10 / 20 / Hepsi (`BUL_SORU_SECENEKLERI`, seçim `localStorage` `haritalarla-cografya:soru-sayisi`, düğmeler `main.js` `soruSecimleriniCiz`). 10/20'de tekrarsız döngü: katman başına sorulan id'ler `haritalarla-cografya:gorulen:<kategori>`'de; önce sorulmamışlar, bitince yeni karışık döngü (tur, döngü sınırına denk gelirse eksik kısmı yeni döngüden tamamlar). Rekor katman + tur uzunluğu başına (10'luk turda eski anahtar korunur). Önceki tek tur açıklaması: tıklanan noktayı `proj.invert` ile enlem-boylama çevirir, haversine ile km hesaplar. Puan: mesafe ≤ tolerans → 100, değilse `100·e^(-(km−tolerans)/100)`. Tolerans öğedeki `tolerans_km` ya da `BUL_TOLERANS_KM[katman]`. Doğru yeri ve kesikli çizgiyi gösterir; tur sonunda özet ve kategori başına rekor (`localStorage`, `haritalarla-cografya:rekor:<kategori>`).
- `src/style.css`: Klasik Atlas görünümü (CSS değişkenleri).
- Taslak mod: `npm run dev`'de veya `VITE_TASLAK=1` ile derlenince doğrulanmamış öğeler kesik kenarlı simgeyle görünür. Normal derlemede yalnızca `dogrulandi: true` olanlar yayına çıkar.
- `.github/workflows/deploy.yml`: `main` dalına gönderimde GitHub Pages'e yayın.

## Durum (2026-12-19)

- MVP iskeleti hazır ve çalışıyor.
- `data/iller.json`: 81 il (2026-12-20 eklendi, kullanıcı isteği).
- `data/` altındaki diğer 181 öğe (35 göl, 25 dağ, 29 ova, 20 maden, 25 enerji, 13 plato, 10 geçit, 24 kıyı şekli) Claude'un hazırladığı TASLAK; hepsi `dogrulandi: false`. Konumlar yaklaşık; öğretmen kontrolü bekleniyor.
- Site yayında, taslak modda (`deploy.yml`'de `VITE_TASLAK: '1'` açık). Öğretmen onayı tamamlanınca bu satır tekrar yoruma alınmalı.
- Ziyaretçi istatistiği: Cloudflare Web Analytics (çerezsiz), beacon `index.html` sonunda, hostname `isleyenahmet.github.io`. Dipnotta bununla ilgili şeffaflık satırı var.
- Logo: `public/logo.svg` / `public/favicon.svg` (şeffaf), `docs/logo-512.png`; paylaşım görseli `public/sosyal-onizleme.png`.
- Depo: https://github.com/isleyenahmet/haritalarlaCografya (`DEPO_URL` ayarlandı). Site adresi: https://isleyenahmet.github.io/haritalarlaCografya/
- "Haritada bul" modu eklendi (2026-12-19).
- Platolar, geçitler, kıyı şekilleri ve Yanlışlarım listesi eklendi (2026-12-19).
- Sırada: öğretmen doğrulaması; il bazlı boyama (tarım, hayvancılık, nüfus); akarsular (çizgi katmanı).

## Tasarım: "Klasik Atlas"

Referans tasarım (claude.ai tuvali, tasarım 1): https://claude.ai/artifact/QrGQqKAeAvmnuGcrULoSVC

- Yazı tipleri: başlıklar Literata (serif), metin Source Sans 3 (Google Fonts).
- Renkler:
  - Sayfa zemini `#F3EFE4`, ana metin `#2B2418`, ikincil metin `#5E5443`
  - Deniz `#BFD9E6`, Türkiye karası `#EBD9AE`, Türkiye sınırı `#7A6545`
  - Komşu ülkeler dolgu `#E9E4D6`, sınır `#B3AC9A`
  - Vurgu / ana düğme `#1F5C7A`
  - Katman renkleri: il `#2B2418`, göl `#1F5C7A`, dağ `#8A3B12`, ova `#4D6B1F`, maden `#5B4A8B`, enerji `#9A6A00`, plato `#4A5560`, geçit `#A3344F`, kıyı `#1E6F6F`
- Harita çerçevesi: 2px koyu kenar, hafif "kâğıt" gölgesi (`6px 6px 0 #D8CFB8`).
- Simge: 32px beyaz (`#FFFDF7`) daire, katman renginde 2px kenar, içinde çizgi ikon (göl: iki dalga, dağ: tepe, ova: yatay çizgiler, maden: kristal, enerji: şimşek, plato: düz tepe, geçit: iki tepe arası, kıyı: çapa).
- İsim etiketi: koyu kutu (`#2B2418`), açık metin, simgenin üstünde; haritanın kenarlarına yakın simgelerde etiket içeri doğru kayar.
- Kategori düğmeleri yuvarlak "hap" biçiminde, seçili olan koyu dolgulu. Dokunma hedefleri en az 44px.

## Yol haritası

1. Kapsamı sabitle: MVP katmanları için yer seçme kriteri (AGS resmî konu dağılımı, KPSS çıkmış sorular, MEB kitapları).
2. Veri formatını kesinleştir (yukarıdaki şema).
3. Paralel iki kol:
   - İçerik: öğretmenle yer listeleri, Wikidata koordinatları, doğrulama.
   - Kod: site iskeleti, Klasik Atlas tasarımı, il sınırları, JSON'dan simgeler.
4. Birleştir; 5–10 adayla dene, geri bildirim topla.
5. GitHub Pages'te yayınla; README, CONTRIBUTING, LICENSE dosyaları.
6. Sonrası: yeni katmanlar, "haritada bul" modu ve mesafeye göre puan, yanlışlarım listesi (hepsi tarayıcıda, login olmadan).
