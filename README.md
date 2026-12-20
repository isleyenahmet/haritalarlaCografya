<p align="center">
  <img src="public/logo.svg" alt="Haritalarla Coğrafya logosu" width="120">
</p>

<h1 align="center">Haritalarla Coğrafya</h1>

<p align="center">
  KPSS ve AGS için <b>ücretsiz ve açık kaynak</b> Türkiye dilsiz harita çalışması.<br>
  Üyelik yok, reklam yok, çıktı almak yok. Siteyi aç ve çalış.
</p>

<p align="center">
  <a href="https://isleyenahmet.github.io/haritalarlaCografya/"><b>→ Siteyi aç: isleyenahmet.github.io/haritalarlaCografya</b></a>
</p>

<p align="center">
  <img src="docs/ekran-goruntusu.png" alt="Haritalarla Coğrafya ekran görüntüsü: Türkiye dilsiz haritası üzerinde göl, dağ ve ova simgeleri" width="900">
</p>

## Neden?

KPSS ve AGS'ye hazırlanan pek çok kişi coğrafyayı hâlâ kâğıda dilsiz harita çıktısı alıp üzerine yazarak çalışıyor. Bu hem zaman hem kâğıt israfı. Haritalarla Coğrafya aynı çalışmayı tarayıcıda yapmanızı sağlar: harita hazır, simgeler yerinde. Siz sadece bilip bilmediğinizi kontrol edersiniz.

## Nasıl kullanılır?

**Çalış modu:** Haritada bir simgeye tıkla, o yerin adı görünsün. Önce tahmin et, sonra aç. Tekrar tıklarsan ad gizlenir.

**Haritada bul modu:** "Tuz Gölü nerede?" gibi bir soru gelir, haritada yerini tıklarsın. Doğru yer ve kaç km uzakta olduğun gösterilir; ne kadar yakınsan o kadar puan. Tur uzunluğunu sen seçersin: 10, 20 ya da "Hepsi" (seçili katmandaki her yer bir kez). 10 ve 20 soruluk turlarda bir katmandaki bütün yerler sorulmadan hiçbir yer tekrar gelmez; tur sonunda kaç yeri gördüğün yazar. Her turun sonunda puanın, o tur uzunluğundaki rekorun ve tekrar çalışman gereken yerler listelenir.

**İller:** "İller" düğmesiyle 81 il plaka numaralarıyla haritaya gelir. Plakaya ya da ilin içine tıklayınca il boyanır ve adı görünür. "Haritada bul"da ilin sınırları içinde herhangi bir yere tıklamak doğru sayılır; yanlış ile tıklarsan hangi ile tıkladığın ve doğru ilin ne kadar uzakta olduğu gösterilir.

**Yanlışlarım:** "Haritada bul"da kaçırdığın yerler (70 puanın altı) otomatik olarak bu listeye girer; tekrar bulduğunda (90 puan ve üstü) listeden çıkar. Listeyi hem Çalış modunda haritada görebilir hem de sadece onlardan tur atabilirsin.

Her iki modda da üstteki düğmelerle tek bir katman (sadece göller, sadece madenler…) seçebilir, fare tekerleğiyle yakınlaşıp sürükleyerek haritada gezebilirsin.

## Haritada neler var?

| Katman | Simge | Örnekler |
|---|---|---|
| İller | plaka numarası | 81 il; sınırlarıyla birlikte |
| Göller | dalga | Van Gölü, Tuz Gölü, Salda Gölü, Bafa Gölü… |
| Dağlar | tepe | Ağrı Dağı, Erciyes Dağı, Kaçkar Dağı, Uludağ… |
| Ovalar | yatay çizgiler | Çukurova, Konya Ovası, Bafra Ovası, Harran Ovası… |
| Madenler | kristal | Divriği (demir), Murgul (bakır), Kırka (bor), Seydişehir (boksit)… |
| Enerji | şimşek | Zonguldak (taş kömürü), Afşin-Elbistan (linyit), Atatürk Barajı, Kızıldere (jeotermal)… |
| Platolar | düz tepe | Haymana, Cihanbeyli, Obruk, Erzurum-Kars, Taşeli… |
| Geçitler | iki tepe arası | Gülek, Belen, Kop, Zigana, Sertavul… |
| Kıyı şekilleri | çapa | İzmit ve Gökova körfezleri, Datça ve Gelibolu yarımadaları, İnceburun… |

Bilgiler bir coğrafya öğretmeninin kontrolünden geçiyor. Onaylanan yerler siteye ekleniyor, liste zamanla büyüyecek.

## Sırada ne var?

- Yeni katmanlar: platolar, geçitler, kıyı şekilleri, akarsular
- İl bazlı konular: tarım ürünleri, hayvancılık, nüfus
- Akarsular

Hepsi yine üyeliksiz çalışacak; rekorların ve ilerlemen sadece kendi tarayıcında saklanır.

## Katkı ver

Kod bilmen gerekmiyor.

- **Hata mı gördün?** Yanlış yerde duran bir simge, eksik bir göl, yanlış yazılmış bir ad… [Issue açarak](https://github.com/isleyenahmet/haritalarlaCografya/issues) bildir.
- **Coğrafya öğretmeni misin?** Verilerin doğrulanmasında yardımın çok değerli. Nasıl yapılacağı [CONTRIBUTING.md](CONTRIBUTING.md) dosyasında.
- **Beğendiysen** depoya yıldız ver ve sınava hazırlanan arkadaşlarınla paylaş.

## Geliştiriciler için

Site, sunucusu olmayan statik bir sayfa: Vite + düz JavaScript, harita `d3-geo` ile SVG olarak çiziliyor.

```bash
npm install
npm run dev       # http://localhost:5173 — doğrulanmamış (taslak) öğeler de görünür
npm run build     # dist/ klasörüne yalnızca onaylı öğelerle derler
```

```
data/          Katman verileri (iller, göller, dağlar, ovalar, madenler, enerji, platolar, geçitler, kıyı şekilleri)
public/geo/    Haritanın çizgileri (Türkiye, iller, komşu ülkeler, göller)
scripts/       Harita dosyasını ham Natural Earth verisinden üreten betik
src/           Sitenin kodu (ayarlar, harita, simgeler, stil)
```

`main` dalına her gönderimde site GitHub Actions ile derlenip GitHub Pages'te yayınlanır (`.github/workflows/deploy.yml`). Haritayı yeniden üretmek için `scripts/harita-hazirla.mjs` dosyasının başındaki açıklamaya bakın.

## Lisans

- Kod: [MIT](LICENSE)
- İçerik (`data/` klasörü): [CC BY-SA 4.0](data/LISANS.md)
- Harita çizgileri: [Natural Earth](https://www.naturalearthdata.com/) (kamu malı)
