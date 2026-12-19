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

1. Haritada bir simgeye tıkla, o yerin adı görünsün. Önce tahmin et, sonra aç.
2. Tekrar tıklarsan ad gizlenir. Böylece aynı haritada tekrar tekrar çalışabilirsin.
3. Üstteki düğmelerle sadece gölleri, dağları ya da ovaları göster.
4. Fare tekerleğiyle yakınlaş, sürükleyerek haritada gez.

## Haritada neler var?

| Katman | Simge | Örnekler |
|---|---|---|
| Göller | dalga | Van Gölü, Tuz Gölü, Salda Gölü, Bafa Gölü… |
| Dağlar | tepe | Ağrı Dağı, Erciyes Dağı, Kaçkar Dağı, Uludağ… |
| Ovalar | yatay çizgiler | Çukurova, Konya Ovası, Bafra Ovası, Harran Ovası… |
| Madenler | kristal | Divriği (demir), Murgul (bakır), Kırka (bor), Seydişehir (boksit)… |
| Enerji | şimşek | Zonguldak (taş kömürü), Afşin-Elbistan (linyit), Atatürk Barajı, Kızıldere (jeotermal)… |

Bilgiler bir coğrafya öğretmeninin kontrolünden geçiyor. Onaylanan yerler siteye ekleniyor, liste zamanla büyüyecek.

## Sırada ne var?

- Yeni katmanlar: platolar, geçitler, kıyı şekilleri, akarsular
- "Haritada bul" modu: adı verilen yeri haritada işaretle
- Yanlış yaptığın yerleri ayrıca tekrar etme

Hepsi yine üyeliksiz çalışacak; ilerlemen sadece kendi tarayıcında saklanacak.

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
data/          Katman verileri (göller, dağlar, ovalar, madenler, enerji)
public/geo/    Haritanın çizgileri (Türkiye, iller, komşu ülkeler, göller)
scripts/       Harita dosyasını ham Natural Earth verisinden üreten betik
src/           Sitenin kodu (ayarlar, harita, simgeler, stil)
```

`main` dalına her gönderimde site GitHub Actions ile derlenip GitHub Pages'te yayınlanır (`.github/workflows/deploy.yml`). Haritayı yeniden üretmek için `scripts/harita-hazirla.mjs` dosyasının başındaki açıklamaya bakın.

## Lisans

- Kod: [MIT](LICENSE)
- İçerik (`data/` klasörü): [CC BY-SA 4.0](data/LISANS.md)
- Harita çizgileri: [Natural Earth](https://www.naturalearthdata.com/) (kamu malı)
