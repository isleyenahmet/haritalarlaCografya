# Haritalarla Coğrafya

KPSS ve AGS'ye hazırlananlar için **ücretsiz ve açık kaynak** Türkiye dilsiz harita çalışması. Kâğıda harita çıktısı alıp üzerine yazmak yerine, tarayıcıda haritadaki simgelere tıklayarak dağları, gölleri ve ovaları çalışırsınız.

- Üyelik yok, reklam yok, ücret yok.
- Haritadaki simgeye tıkla, adını gör; tekrar tıkla, gizle.
- Katman seç (göller, dağlar, ovalar), yakınlaş, sürükleyerek gez.

> Proje MVP aşamasında. Veriler bir coğrafya öğretmeninin kontrolünden geçtikçe yayına alınıyor.

## Bilgisayarınızda çalıştırma

Gerekenler: [Node.js](https://nodejs.org/) 20 veya üstü.

```bash
npm install
npm run dev
```

Terminalde çıkan adresi (genellikle http://localhost:5173) tarayıcıda açın. Geliştirme modunda doğrulanmamış (taslak) öğeler de kesik kenarlı simgeyle görünür.

Yayın için derleme:

```bash
npm run build      # dist/ klasörüne yalnızca doğrulanmış öğelerle derler
npm run preview    # derlenmiş siteyi yerelde gösterir
```

## Klasör yapısı

```
data/            Katman verileri (göller, dağlar, ovalar) — CC BY-SA 4.0
public/geo/      Haritanın çizgileri (Türkiye, iller, komşu ülkeler, göller)
scripts/         Harita dosyasını ham veriden üreten betik
src/             Sitenin kodu
  ayarlar.js     Depo adresi, katman renkleri, taslak mod
  harita.js      Haritayı çizer; yakınlaştırma ve kaydırma
  main.js        Simgeler, filtreler, düğmeler
  style.css      "Klasik Atlas" görünümü
```

## Veri eklemek

Bkz. [CONTRIBUTING.md](CONTRIBUTING.md). Kısaca: `data/` altındaki JSON dosyalarına bir satır ekleyin, `kaynak` yazın, `dogrulandi` alanını öğretmen onayından sonra `true` yapın.

## Haritayı yeniden üretmek

`public/geo/turkiye.topo.json` hazır gelir; çoğu zaman dokunmanız gerekmez. Yeniden üretmek için `scripts/harita-hazirla.mjs` dosyasının başındaki üç Natural Earth dosyasını `ham-veri/` klasörüne indirip `npm run harita` çalıştırın.

## Yayınlama (GitHub Pages)

1. Depoyu GitHub'a gönderin.
2. Depoda **Settings → Pages → Source** kısmından **GitHub Actions**'ı seçin.
3. `main` dalına her gönderimde site otomatik derlenip yayınlanır (`.github/workflows/deploy.yml`).

`src/ayarlar.js` içindeki `DEPO_URL` değerini kendi depo adresinizle değiştirmeyi unutmayın.

## Lisans ve kaynaklar

- Kod: [MIT](LICENSE)
- İçerik (`data/`): [CC BY-SA 4.0](data/LISANS.md)
- Harita çizgileri: [Natural Earth](https://www.naturalearthdata.com/) (kamu malı)
